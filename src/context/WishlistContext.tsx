import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { apiRequest } from '../services/api';
import type { FoodItem } from '../types';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';

const DEMO_WISHLIST_KEY = 'foodiehub_demo_wishlist';

interface WishlistContextValue {
  wishlistIds: string[];
  wishlistCount: number;
  isDemoWishlist: boolean;
  isWishlisted: (foodId: string) => boolean;
  toggleWishlist: (food: FoodItem) => Promise<void>;
  clearWishlist: () => void;
}

const WishlistContext = createContext<WishlistContextValue | null>(null);

function readLocalWishlist(): string[] {
  try {
    const raw = localStorage.getItem(DEMO_WISHLIST_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((id): id is string => typeof id === 'string') : [];
  } catch {
    return [];
  }
}

function writeLocalWishlist(ids: string[]): void {
  try {
    localStorage.setItem(DEMO_WISHLIST_KEY, JSON.stringify(ids));
  } catch {
    // ignore storage quota
  }
}

export function WishlistProvider({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, user } = useAuth();
  const { showToast } = useToast();
  const [wishlistIds, setWishlistIds] = useState<string[]>(readLocalWishlist);

  const isBackendCustomer = Boolean(isAuthenticated && user?.role !== 'manager');

  useEffect(() => {
    if (!isBackendCustomer) return;
    let cancelled = false;
    async function syncWishlist() {
      const localIds = readLocalWishlist();
      try {
        if (localIds.length > 0) {
          const res = await apiRequest<{ foodIds: string[] }>('/wishlist/merge', {
            method: 'POST',
            body: JSON.stringify({ foodIds: localIds }),
          });
          if (!cancelled) {
            setWishlistIds(res.foodIds);
            localStorage.removeItem(DEMO_WISHLIST_KEY);
          }
          return;
        }
        const res = await apiRequest<{ foodIds: string[] }>('/wishlist');
        if (!cancelled) setWishlistIds(res.foodIds);
      } catch {
        // retain local list if offline
      }
    }
    syncWishlist();
    return () => {
      cancelled = true;
    };
  }, [isBackendCustomer]);

  const isWishlisted = useCallback(
    (foodId: string) => wishlistIds.includes(foodId),
    [wishlistIds],
  );

  const toggleWishlist = useCallback(
    async (food: FoodItem) => {
      if (isBackendCustomer) {
        try {
          const res = await apiRequest<{ foodIds: string[]; saved: boolean }>(
            `/wishlist/${food.id}`,
            { method: 'POST' },
          );
          setWishlistIds(res.foodIds);
          showToast(
            res.saved ? `Saved ${food.name} to wishlist` : `Removed ${food.name} from wishlist`,
            { type: res.saved ? 'success' : 'info' },
          );
          return;
        } catch (err) {
          showToast(err instanceof Error ? err.message : 'Could not update wishlist.', {
            type: 'error',
          });
          return;
        }
      }

      setWishlistIds((prev) => {
        const exists = prev.includes(food.id);
        const next = exists ? prev.filter((id) => id !== food.id) : [food.id, ...prev];
        writeLocalWishlist(next);
        showToast(
          exists
            ? `Removed ${food.name} from browser wishlist`
            : `Saved ${food.name} to browser wishlist (demo local storage)`,
          { type: exists ? 'info' : 'success' },
        );
        return next;
      });
    },
    [isBackendCustomer, showToast],
  );

  const clearWishlist = useCallback(() => {
    setWishlistIds([]);
    localStorage.removeItem(DEMO_WISHLIST_KEY);
  }, []);

  return (
    <WishlistContext.Provider
      value={{
        wishlistIds,
        wishlistCount: wishlistIds.length,
        isDemoWishlist: !isBackendCustomer,
        isWishlisted,
        toggleWishlist,
        clearWishlist,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist(): WishlistContextValue {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error('useWishlist must be used inside WishlistProvider');
  return ctx;
}
