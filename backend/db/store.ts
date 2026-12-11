import fs from 'fs';
import path from 'path';
import type { DatabaseStore, OrderStatus, SafeUser, User } from '../types.ts';
import {
  createInitialSeedData,
  DEFAULT_DEMO_COUPONS,
  DEFAULT_STOCK_CONFIG,
} from './seedData.ts';

const DATA_DIR = path.resolve(process.cwd(), 'backend', 'data');
const STORE_PATH = path.join(DATA_DIR, 'store.json');

let memoryStore: DatabaseStore | null = null;

function mapLegacyOrderStatus(status: string): OrderStatus {
  switch (status) {
    case 'Pending':
    case 'Confirmed':
    case 'Placed':
      return 'Placed';
    case 'Preparing':
      return 'Preparing';
    case 'Out for Delivery':
    case 'Ready':
      return 'Ready';
    case 'Delivered':
      return 'Delivered';
    case 'Cancelled':
      return 'Cancelled';
    default:
      return 'Placed';
  }
}

function migrateStore(store: DatabaseStore): boolean {
  let dirty = false;

  if (!Array.isArray(store.coupons) || store.coupons.length === 0) {
    store.coupons = DEFAULT_DEMO_COUPONS.map((c) => ({ ...c }));
    dirty = true;
  }

  if (!Array.isArray(store.wishlists)) {
    store.wishlists = [];
    dirty = true;
  }

  const anyStockConfigured = store.foods.some(
    (f) => f.stockQuantity !== undefined && f.stockQuantity !== null,
  );
  if (!anyStockConfigured) {
    for (const food of store.foods) {
      const cfg = DEFAULT_STOCK_CONFIG[food.id];
      if (cfg) {
        food.stockQuantity = cfg.stockQuantity;
        food.lowStockThreshold = cfg.lowStockThreshold;
        dirty = true;
      }
    }
  }

  for (const order of store.orders) {
    const mapped = mapLegacyOrderStatus(order.status as unknown as string);
    if (order.status !== mapped) {
      order.status = mapped;
      dirty = true;
    }
    if (Array.isArray(order.statusHistory)) {
      for (const entry of order.statusHistory) {
        const mappedEntry = mapLegacyOrderStatus(entry.status as unknown as string);
        if (entry.status !== mappedEntry) {
          entry.status = mappedEntry;
          dirty = true;
        }
      }
    }
    if (order.discountAmount === undefined) {
      order.discountAmount = 0;
      dirty = true;
    }
  }

  return dirty;
}

export function recalculateFoodRatings(store: DatabaseStore): void {
  const publishedReviews = store.reviews.filter((r) => r.status === 'published');
  for (const food of store.foods) {
    const foodReviews = publishedReviews.filter((r) => r.foodId === food.id);
    food.reviewCount = foodReviews.length;
    if (foodReviews.length === 0) {
      food.avgRating = 0;
    } else {
      const sum = foodReviews.reduce((acc, r) => acc + r.rating, 0);
      food.avgRating = Math.round((sum / foodReviews.length) * 10) / 10;
    }
  }
}

function loadStoreFromDisk(): DatabaseStore {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(STORE_PATH)) {
    const seed = createInitialSeedData();
    recalculateFoodRatings(seed);
    fs.writeFileSync(STORE_PATH, JSON.stringify(seed, null, 2), 'utf8');
    return seed;
  }
  try {
    const raw = fs.readFileSync(STORE_PATH, 'utf8');
    const parsed = JSON.parse(raw) as DatabaseStore;
    const migrated = migrateStore(parsed);
    recalculateFoodRatings(parsed);
    if (migrated) {
      fs.writeFileSync(STORE_PATH, JSON.stringify(parsed, null, 2), 'utf8');
    }
    return parsed;
  } catch {
    const seed = createInitialSeedData();
    recalculateFoodRatings(seed);
    fs.writeFileSync(STORE_PATH, JSON.stringify(seed, null, 2), 'utf8');
    return seed;
  }
}

export function getStore(): DatabaseStore {
  if (!memoryStore) {
    memoryStore = loadStoreFromDisk();
  }
  return memoryStore;
}

export function saveStore(store: DatabaseStore): void {
  recalculateFoodRatings(store);
  memoryStore = store;
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const tempPath = `${STORE_PATH}.tmp`;
  fs.writeFileSync(tempPath, JSON.stringify(store, null, 2), 'utf8');
  fs.renameSync(tempPath, STORE_PATH);
}

export function toSafeUser(user: User): SafeUser {
  return {
    id: user.id,
    fullName: user.fullName,
    email: user.email,
    phone: user.phone,
    role: user.role,
    createdAt: user.createdAt,
  };
}
