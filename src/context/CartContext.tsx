import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { apiRequest } from '../services/api';
import type { CartItem, FoodItem } from '../types';
import { useAuth } from './AuthContext';

interface CartContextValue {
  items: CartItem[];
  itemCount: number;
  subtotal: number;
  deliveryFee: number;
  total: number;
  freeDeliveryRemaining: number;
  isDrawerOpen: boolean;
  lastAddedName: string | null;
  openDrawer: () => void;
  closeDrawer: () => void;
  addItem: (food: FoodItem, quantity?: number) => Promise<void>;
  updateQuantity: (foodId: string, quantity: number) => Promise<void>;
  removeItem: (foodId: string) => Promise<void>;
  clearCart: () => Promise<void>;
  refreshCart: () => Promise<void>;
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
  const [items, setItems] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(GUEST_CART_KEY);
      return saved ? (JSON.parse(saved) as CartItem[]) : [];
    } catch {
      return [];
    }
  });
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [lastAddedName, setLastAddedName] = useState<string | null>(null);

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
      setLastAddedName(food.name);
      window.setTimeout(() => setLastAddedName((curr) => (curr === food.name ? null : curr)), 2200);

      if (isAuthenticated && user?.role !== 'manager') {
        const data = await apiRequest<{ items: CartItem[] }>('/cart/items', {
          method: 'POST',
          body: JSON.stringify({ foodId: food.id, quantity }),
        });
        setItems(data.items);
        return;
      }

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
    },
    [isAuthenticated, user?.role, persistGuestCart],
  );

  const updateQuantity = useCallback(
    async (foodId: string, quantity: number) => {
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
    },
    [isAuthenticated, user?.role, persistGuestCart],
  );

  const removeItem = useCallback(
    async (foodId: string) => {
      if (isAuthenticated && user?.role !== 'manager') {
        const data = await apiRequest<{ items: CartItem[] }>(`/cart/items/${foodId}`, {
          method: 'DELETE',
        });
        setItems(data.items);
        return;
      }

      setItems((prev) => {
        const next = prev.filter((i) => i.foodId !== foodId);
        persistGuestCart(next);
        return next;
      });
    },
    [isAuthenticated, user?.role, persistGuestCart],
  );

  const clearCart = useCallback(async () => {
    if (isAuthenticated && user?.role !== 'manager') {
      await apiRequest<{ items: CartItem[] }>('/cart', { method: 'DELETE' });
    }
    localStorage.removeItem(GUEST_CART_KEY);
    setItems([]);
  }, [isAuthenticated, user?.role]);

  const { itemCount, subtotal, deliveryFee, total, freeDeliveryRemaining } = useMemo(() => {
    const count = items.reduce((sum, i) => sum + i.quantity, 0);
    const sub = Math.round(items.reduce((sum, i) => sum + i.price * i.quantity, 0) * 100) / 100;
    const fee = sub === 0 || sub >= 45 ? 0 : 4.99;
    const tot = Math.round((sub + fee) * 100) / 100;
    const remaining = Math.max(0, Math.round((45 - sub) * 100) / 100);
    return {
      itemCount: count,
      subtotal: sub,
      deliveryFee: fee,
      total: tot,
      freeDeliveryRemaining: remaining,
    };
  }, [items]);

  return (
    <CartContext.Provider
      value={{
        items,
        itemCount,
        subtotal,
        deliveryFee,
        total,
        freeDeliveryRemaining,
        isDrawerOpen,
        lastAddedName,
        openDrawer: () => setIsDrawerOpen(true),
        closeDrawer: () => setIsDrawerOpen(false),
        addItem,
        updateQuantity,
        removeItem,
        clearCart,
        refreshCart,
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
