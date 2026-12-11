import type { Response } from 'express';
import { getStore, saveStore } from '../db/store.ts';
import type { AuthenticatedRequest } from '../middleware/auth.ts';

export function getWishlist(req: AuthenticatedRequest, res: Response): void {
  if (!req.user) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  const store = getStore();
  const record = store.wishlists.find((w) => w.userId === req.user!.id);
  const validFoodIds = new Set(store.foods.map((f) => f.id));
  const foodIds = (record?.foodIds || []).filter((id) => validFoodIds.has(id));
  res.json({ foodIds });
}

export function toggleWishlistItem(req: AuthenticatedRequest, res: Response): void {
  if (!req.user) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  const { foodId } = req.params;
  const store = getStore();
  const food = store.foods.find((f) => f.id === foodId);
  if (!food) {
    res.status(404).json({ error: 'Dish not found.' });
    return;
  }

  const now = new Date().toISOString();
  let record = store.wishlists.find((w) => w.userId === req.user!.id);
  if (!record) {
    record = { userId: req.user.id, foodIds: [], updatedAt: now };
    store.wishlists.push(record);
  }

  const exists = record.foodIds.includes(foodId);
  if (exists) {
    record.foodIds = record.foodIds.filter((id) => id !== foodId);
  } else {
    record.foodIds.unshift(foodId);
  }
  record.updatedAt = now;

  saveStore(store);
  res.json({ foodIds: record.foodIds, saved: !exists });
}

export function mergeWishlist(req: AuthenticatedRequest, res: Response): void {
  if (!req.user) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  const { foodIds } = req.body ?? {};
  const store = getStore();
  const validFoodIds = new Set(store.foods.map((f) => f.id));
  const incoming = Array.isArray(foodIds)
    ? foodIds.filter((id): id is string => typeof id === 'string' && validFoodIds.has(id))
    : [];

  const now = new Date().toISOString();
  let record = store.wishlists.find((w) => w.userId === req.user!.id);
  if (!record) {
    record = { userId: req.user.id, foodIds: [], updatedAt: now };
    store.wishlists.push(record);
  }

  const merged = Array.from(new Set([...incoming, ...record.foodIds]));
  record.foodIds = merged;
  record.updatedAt = now;
  saveStore(store);

  res.json({ foodIds: record.foodIds });
}
