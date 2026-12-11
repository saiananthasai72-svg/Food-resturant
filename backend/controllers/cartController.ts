import type { Response } from 'express';
import { getStore, saveStore } from '../db/store.ts';
import type { AuthenticatedRequest } from '../middleware/auth.ts';

function buildExpandedCart(userId: string) {
  const store = getStore();
  const record = store.carts.find((c) => c.userId === userId);
  if (!record) return [];

  const expanded = [];
  for (const item of record.items) {
    const food = store.foods.find((f) => f.id === item.foodId && f.isAvailable);
    if (food) {
      const effectivePrice =
        food.isSpecialOffer && food.discountPercent > 0
          ? Math.round(food.price * (1 - food.discountPercent / 100) * 100) / 100
          : food.price;
      expanded.push({
        foodId: food.id,
        name: food.name,
        price: effectivePrice,
        originalPrice: food.price,
        image: food.image,
        categoryName: food.categoryName,
        quantity: item.quantity,
      });
    }
  }
  return expanded;
}

export function getCart(req: AuthenticatedRequest, res: Response): void {
  if (!req.user) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  res.json({ items: buildExpandedCart(req.user.id) });
}

export function addToCart(req: AuthenticatedRequest, res: Response): void {
  if (!req.user) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  const { foodId, quantity } = req.body ?? {};
  const qty = Math.max(1, Math.min(25, Math.floor(Number(quantity) || 1)));

  const store = getStore();
  const food = store.foods.find((f) => f.id === foodId && f.isAvailable);
  if (!food) {
    res.status(404).json({ error: 'Dish not found or currently unavailable.' });
    return;
  }

  let record = store.carts.find((c) => c.userId === req.user!.id);
  if (!record) {
    record = { userId: req.user.id, items: [], updatedAt: new Date().toISOString() };
    store.carts.push(record);
  }

  const existing = record.items.find((i) => i.foodId === food.id);
  if (existing) {
    existing.quantity = Math.min(25, existing.quantity + qty);
  } else {
    record.items.push({ foodId: food.id, quantity: qty });
  }
  record.updatedAt = new Date().toISOString();
  saveStore(store);

  res.json({ items: buildExpandedCart(req.user.id) });
}

export function updateCartItem(req: AuthenticatedRequest, res: Response): void {
  if (!req.user) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  const { foodId } = req.params;
  const qty = Math.floor(Number(req.body?.quantity));
  if (!Number.isFinite(qty)) {
    res.status(400).json({ error: 'Valid quantity is required.' });
    return;
  }

  const store = getStore();
  const record = store.carts.find((c) => c.userId === req.user!.id);
  if (!record) {
    res.json({ items: [] });
    return;
  }

  if (qty <= 0) {
    record.items = record.items.filter((i) => i.foodId !== foodId);
  } else {
    const item = record.items.find((i) => i.foodId === foodId);
    if (item) {
      item.quantity = Math.min(25, qty);
    }
  }
  record.updatedAt = new Date().toISOString();
  saveStore(store);

  res.json({ items: buildExpandedCart(req.user.id) });
}

export function removeFromCart(req: AuthenticatedRequest, res: Response): void {
  if (!req.user) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  const { foodId } = req.params;
  const store = getStore();
  const record = store.carts.find((c) => c.userId === req.user!.id);
  if (record) {
    record.items = record.items.filter((i) => i.foodId !== foodId);
    record.updatedAt = new Date().toISOString();
    saveStore(store);
  }
  res.json({ items: buildExpandedCart(req.user.id) });
}

export function clearCart(req: AuthenticatedRequest, res: Response): void {
  if (!req.user) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  const store = getStore();
  const record = store.carts.find((c) => c.userId === req.user!.id);
  if (record) {
    record.items = [];
    record.updatedAt = new Date().toISOString();
    saveStore(store);
  }
  res.json({ items: [] });
}

export function mergeCart(req: AuthenticatedRequest, res: Response): void {
  if (!req.user) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  const incoming = Array.isArray(req.body?.items) ? req.body.items : [];
  const store = getStore();
  let record = store.carts.find((c) => c.userId === req.user!.id);
  if (!record) {
    record = { userId: req.user.id, items: [], updatedAt: new Date().toISOString() };
    store.carts.push(record);
  }

  for (const entry of incoming) {
    if (!entry || typeof entry.foodId !== 'string') continue;
    const food = store.foods.find((f) => f.id === entry.foodId && f.isAvailable);
    if (!food) continue;
    const qty = Math.max(1, Math.min(25, Math.floor(Number(entry.quantity) || 1)));
    const existing = record.items.find((i) => i.foodId === food.id);
    if (existing) {
      existing.quantity = Math.min(25, existing.quantity + qty);
    } else {
      record.items.push({ foodId: food.id, quantity: qty });
    }
  }
  record.updatedAt = new Date().toISOString();
  saveStore(store);
  res.json({ items: buildExpandedCart(req.user.id) });
}
