import crypto from 'crypto';
import type { Response } from 'express';
import { getStore, saveStore } from '../db/store.ts';
import type { AuthenticatedRequest } from '../middleware/auth.ts';
import { ORDER_STATUSES, type Order, type OrderItem, type OrderStatus } from '../types.ts';
import { isNonEmptyString, isValidPhone } from '../utils/validation.ts';

export function createOrder(req: AuthenticatedRequest, res: Response): void {
  if (!req.user) {
    res.status(401).json({ error: 'Please sign in to place an order.' });
    return;
  }

  const { deliveryAddress, deliveryNotes, phone, items } = req.body ?? {};

  if (!isNonEmptyString(deliveryAddress, 300) || deliveryAddress.trim().length < 8) {
    res.status(400).json({ error: 'Please provide a complete delivery address.' });
    return;
  }

  const contactPhone = typeof phone === 'string' && phone.trim() ? phone.trim() : req.user.phone;
  if (!isValidPhone(contactPhone)) {
    res.status(400).json({ error: 'Please provide a valid contact phone number.' });
    return;
  }

  const store = getStore();
  let requestedItems: { foodId: string; quantity: number }[] = Array.isArray(items) ? items : [];

  if (requestedItems.length === 0) {
    const cart = store.carts.find((c) => c.userId === req.user!.id);
    if (cart && cart.items.length > 0) {
      requestedItems = cart.items;
    }
  }

  if (requestedItems.length === 0) {
    res.status(400).json({ error: 'Your cart is empty.' });
    return;
  }

  const orderItems: OrderItem[] = [];
  let subtotal = 0;

  for (const entry of requestedItems) {
    if (!entry || typeof entry.foodId !== 'string') continue;
    const food = store.foods.find((f) => f.id === entry.foodId && f.isAvailable);
    if (!food) {
      res.status(400).json({ error: 'One or more dishes in your cart are currently unavailable.' });
      return;
    }
    const quantity = Math.max(1, Math.min(25, Math.floor(Number(entry.quantity) || 1)));
    const unitPrice =
      food.isSpecialOffer && food.discountPercent > 0
        ? Math.round(food.price * (1 - food.discountPercent / 100) * 100) / 100
        : food.price;

    orderItems.push({
      foodId: food.id,
      name: food.name,
      price: unitPrice,
      quantity,
      image: food.image,
    });
    subtotal += unitPrice * quantity;
  }

  if (orderItems.length === 0) {
    res.status(400).json({ error: 'No valid dishes selected for checkout.' });
    return;
  }

  subtotal = Math.round(subtotal * 100) / 100;
  const deliveryFee = subtotal >= 45 ? 0 : 4.99;
  const total = Math.round((subtotal + deliveryFee) * 100) / 100;
  const now = new Date().toISOString();
  const nextNumber = 1041 + store.orders.length;

  const newOrder: Order = {
    id: `ord-${crypto.randomUUID().slice(0, 8)}`,
    orderNumber: `FH-${nextNumber}`,
    userId: req.user.id,
    customerName: req.user.fullName,
    customerEmail: req.user.email,
    customerPhone: contactPhone,
    deliveryAddress: deliveryAddress.trim(),
    deliveryNotes: typeof deliveryNotes === 'string' ? deliveryNotes.trim().slice(0, 300) : '',
    items: orderItems,
    subtotal,
    deliveryFee,
    total,
    paymentMethod: 'Cash on Delivery',
    status: 'Pending',
    statusHistory: [{ status: 'Pending', timestamp: now, note: 'Order received by FoodieHub kitchen' }],
    createdAt: now,
    updatedAt: now,
  };

  store.orders.unshift(newOrder);

  // Clear customer's persisted cart after order confirmation
  const cart = store.carts.find((c) => c.userId === req.user!.id);
  if (cart) {
    cart.items = [];
    cart.updatedAt = now;
  }

  saveStore(store);
  res.status(201).json({ order: newOrder });
}

export function getMyOrders(req: AuthenticatedRequest, res: Response): void {
  if (!req.user) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  const store = getStore();
  const userOrders = store.orders
    .filter((o) => o.userId === req.user!.id)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .map((order) => ({
      ...order,
      items: order.items.map((item) => ({
        ...item,
        reviewed: store.reviews.some(
          (r) => r.orderId === order.id && r.foodId === item.foodId && r.userId === req.user!.id,
        ),
      })),
    }));

  res.json({ orders: userOrders });
}

export function getOrderById(req: AuthenticatedRequest, res: Response): void {
  if (!req.user) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  const { id } = req.params;
  const store = getStore();
  const order = store.orders.find((o) => o.id === id || o.orderNumber === id);
  if (!order) {
    res.status(404).json({ error: 'Order not found.' });
    return;
  }
  if (order.userId !== req.user.id && req.user.role !== 'manager') {
    res.status(403).json({ error: 'Access denied.' });
    return;
  }
  res.json({ order });
}

export function listAllOrders(req: AuthenticatedRequest, res: Response): void {
  const store = getStore();
  const statusFilter = typeof req.query.status === 'string' ? req.query.status.trim() : '';
  let orders = [...store.orders].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );
  if (statusFilter && statusFilter !== 'All') {
    orders = orders.filter((o) => o.status === statusFilter);
  }
  res.json({ orders });
}

export function updateOrderStatus(req: AuthenticatedRequest, res: Response): void {
  const { id } = req.params;
  const { status, note } = req.body ?? {};
  if (typeof status !== 'string' || !ORDER_STATUSES.includes(status as OrderStatus)) {
    res.status(400).json({ error: 'Invalid order status.' });
    return;
  }

  const store = getStore();
  const order = store.orders.find((o) => o.id === id);
  if (!order) {
    res.status(404).json({ error: 'Order not found.' });
    return;
  }

  const now = new Date().toISOString();
  order.status = status as OrderStatus;
  order.updatedAt = now;
  order.statusHistory.push({
    status: status as OrderStatus,
    timestamp: now,
    note: typeof note === 'string' && note.trim() ? note.trim().slice(0, 200) : undefined,
  });

  saveStore(store);
  res.json({ order });
}
