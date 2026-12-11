import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { apiRequest } from '../services/api';
import type { CartItem, Coupon, FoodItem } from '../types';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';

interface CartContextValue {
  items: CartItem[];
  itemCount: number;
  subtotal: number;
  appliedCoupon: Coupon | null;
  discountAmount: number;
  deliveryFee: number;
  total: number;
  freeDeliveryRemaining: number;
  isDrawerOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  addItem: (food: FoodItem, quantity?: number) => Promise<void>;
  updateQuantity: (foodId: string, quantity: number) => Promise<void>;
  removeItem: (foodId: string) => Promise<void>;
  clearCart: () => Promise<void>;
  refreshCart: () => Promise<void>;
  applyCoupon: (code: string) => Promise<Coupon>;
  removeCoupon: () => void;
}

const GUEST_CART_KEY = 'foodiehub_guest_cart';

function getEffectivePrice(food: FoodItem): number {
  if (food.isSpecialOffer && food.discountPercent > 0) {
    return Math.round(food.price * (1 - food.discountPercent / 100) * 100) / 100;
  }
  return food.price;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, user } = useAuth();
  const { showToast } = useToast();
  const [items, setItems] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(GUEST_CART_KEY);
      return saved ? (JSON.parse(saved) as CartItem[]) : [];
    } catch {
      return [];
    }
  });
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);

  const openDrawer = useCallback(() => setIsDrawerOpen(true), []);
  const closeDrawer = useCallback(() => setIsDrawerOpen(false), []);

  const persistGuestCart = useCallback((nextItems: CartItem[]) => {
    try {
      localStorage.setItem(GUEST_CART_KEY, JSON.stringify(nextItems));
    } catch {
      // ignore storage quota
    }
  }, []);

  const refreshCart = useCallback(async () => {
    if (!isAuthenticated || user?.role === 'manager') return;
    try {
      const data = await apiRequest<{ items: CartItem[] }>('/cart');
      setItems(data.items);
    } catch {
      // ignore transient error
    }
  }, [isAuthenticated, user?.role]);

  // Merge guest cart into backend cart upon login/signup
  useEffect(() => {
    if (!isAuthenticated || user?.role === 'manager') return;
    let cancelled = false;
    async function syncCart() {
      let guestItems: CartItem[] = [];
      try {
        const raw = localStorage.getItem(GUEST_CART_KEY);
        if (raw) guestItems = JSON.parse(raw) as CartItem[];
      } catch {
        guestItems = [];
      }

      if (guestItems.length > 0) {
        try {
          const data = await apiRequest<{ items: CartItem[] }>('/cart/merge', {
            method: 'POST',
            body: JSON.stringify({
              items: guestItems.map((i) => ({ foodId: i.foodId, quantity: i.quantity })),
            }),
          });
          if (!cancelled) {
            setItems(data.items);
            localStorage.removeItem(GUEST_CART_KEY);
          }
          return;
        } catch {
          // fallback to refresh
        }
      }
      if (!cancelled) {
        await refreshCart();
      }
    }
    syncCart();
    return () => {
      cancelled = true;
    };
  }, [isAuthenticated, user?.role, refreshCart]);

  const addItem = useCallback(
    async (food: FoodItem, quantity = 1) => {
      if (!food.isAvailable) {
        showToast(`${food.name} is currently unavailable.`, { type: 'error' });
        return;
      }

      const existingQty = items.find((i) => i.foodId === food.id)?.quantity ?? 0;
      if (food.stockQuantity !== null && food.stockQuantity !== undefined) {
        if (food.stockQuantity <= 0) {
          showToast(`${food.name} is currently out of stock.`, { type: 'error' });
          return;
        }
        if (existingQty + quantity > food.stockQuantity) {
          showToast(
            `Only ${food.stockQuantity} portion(s) of ${food.name} available.`,
            { type: 'error' },
          );
          return;
        }
      }

      try {
        if (isAuthenticated && user?.role !== 'manager') {
          const data = await apiRequest<{ items: CartItem[] }>('/cart/items', {
            method: 'POST',
            body: JSON.stringify({ foodId: food.id, quantity }),
          });
          setItems(data.items);
        } else {
          setItems((prev) => {
            const existing = prev.find((i) => i.foodId === food.id);
            const unitPrice = getEffectivePrice(food);
            const next = existing
              ? prev.map((i) =>
                  i.foodId === food.id
                    ? { ...i, quantity: Math.min(25, i.quantity + quantity), price: unitPrice }
                    : i,
                )
              : [
                  ...prev,
                  {
                    foodId: food.id,
                    name: food.name,
                    price: unitPrice,
                    originalPrice: food.price,
                    image: food.image,
                    categoryName: food.categoryName,
                    quantity,
                  },
                ];
            persistGuestCart(next);
            return next;
          });
        }
        showToast(`Added ${quantity > 1 ? `${quantity}× ` : ''}${food.name} to basket`, {
          type: 'success',
          actionLabel: 'View Cart',
          onAction: openDrawer,
        });
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Could not add item to cart.', {
          type: 'error',
        });
      }
    },
    [items, isAuthenticated, user?.role, persistGuestCart, showToast, openDrawer],
  );

  const updateQuantity = useCallback(
    async (foodId: string, quantity: number) => {
      try {
        if (isAuthenticated && user?.role !== 'manager') {
          const data = await apiRequest<{ items: CartItem[] }>(`/cart/items/${foodId}`, {
            method: 'PATCH',
            body: JSON.stringify({ quantity }),
          });
          setItems(data.items);
          return;
        }

        setItems((prev) => {
          const next =
            quantity <= 0
              ? prev.filter((i) => i.foodId !== foodId)
              : prev.map((i) =>
                  i.foodId === foodId ? { ...i, quantity: Math.min(25, quantity) } : i,
                );
          persistGuestCart(next);
          return next;
        });
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Could not update quantity.', {
          type: 'error',
        });
      }
    },
    [isAuthenticated, user?.role, persistGuestCart, showToast],
  );

  const removeItem = useCallback(
    async (foodId: string) => {
      const target = items.find((i) => i.foodId === foodId);
      try {
        if (isAuthenticated && user?.role !== 'manager') {
          const data = await apiRequest<{ items: CartItem[] }>(`/cart/items/${foodId}`, {
            method: 'DELETE',
          });
          setItems(data.items);
        } else {
          setItems((prev) => {
            const next = prev.filter((i) => i.foodId !== foodId);
            persistGuestCart(next);
            return next;
          });
        }
        if (target) {
          showToast(`Removed ${target.name} from basket`, { type: 'info' });
        }
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Could not remove item.', {
          type: 'error',
        });
      }
    },
    [items, isAuthenticated, user?.role, persistGuestCart, showToast],
  );

  const clearCart = useCallback(async () => {
    if (isAuthenticated && user?.role !== 'manager') {
      await apiRequest<{ items: CartItem[] }>('/cart', { method: 'DELETE' });
    }
    localStorage.removeItem(GUEST_CART_KEY);
    setItems([]);
    setAppliedCoupon(null);
  }, [isAuthenticated, user?.role]);

  const { itemCount, subtotal, discountAmount, deliveryFee, total, freeDeliveryRemaining } = useMemo(() => {
    const count = items.reduce((sum, i) => sum + i.quantity, 0);
    const sub = Math.round(items.reduce((sum, i) => sum + i.price * i.quantity, 0) * 100) / 100;
    const fee = sub === 0 || sub >= 45 ? 0 : 4.99;

    let discount = 0;
    if (appliedCoupon && sub >= appliedCoupon.minOrder) {
      discount =
        appliedCoupon.discountType === 'percent'
          ? Math.round(sub * (appliedCoupon.value / 100) * 100) / 100
          : Math.min(sub, Math.round(appliedCoupon.value * 100) / 100);
    }

    const tot = sub === 0 ? 0 : Math.max(0, Math.round((sub - discount + fee) * 100) / 100);
    const remaining = Math.max(0, Math.round((45 - sub) * 100) / 100);
    return {
      itemCount: count,
      subtotal: sub,
      discountAmount: discount,
      deliveryFee: fee,
      total: tot,
      freeDeliveryRemaining: remaining,
    };
  }, [items, appliedCoupon]);

  // Clear applied coupon automatically if cart becomes empty or drops below minOrder
  useEffect(() => {
    if (appliedCoupon && (subtotal === 0 || subtotal < appliedCoupon.minOrder)) {
      if (subtotal > 0) {
        showToast(
          `Coupon ${appliedCoupon.code} removed (requires $${appliedCoupon.minOrder.toFixed(2)} minimum).`,
          { type: 'info' },
        );
      }
      setAppliedCoupon(null);
    }
  }, [subtotal, appliedCoupon, showToast]);

  const applyCoupon = useCallback(
    async (code: string): Promise<Coupon> => {
      const res = await apiRequest<{ valid: boolean; coupon: Coupon; discountAmount: number }>(
        '/coupons/validate',
        {
          method: 'POST',
          body: JSON.stringify({ code: code.trim(), subtotal }),
        },
      );
      setAppliedCoupon(res.coupon);
      showToast(`Coupon ${res.coupon.code} applied (-$${res.discountAmount.toFixed(2)})`, {
        type: 'success',
      });
      return res.coupon;
    },
    [subtotal, showToast],
  );

  const removeCoupon = useCallback(() => {
    if (appliedCoupon) {
      showToast(`Removed coupon ${appliedCoupon.code}`, { type: 'info' });
    }
    setAppliedCoupon(null);
  }, [appliedCoupon, showToast]);

  return (
    <CartContext.Provider
      value={{
        items,
        itemCount,
        subtotal,
        appliedCoupon,
        discountAmount,
        deliveryFee,
        total,
        freeDeliveryRemaining,
        isDrawerOpen,
        openDrawer,
        closeDrawer,
        addItem,
        updateQuantity,
        removeItem,
        clearCart,
        refreshCart,
        applyCoupon,
        removeCoupon,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside CartProvider');
  return ctx;
}
