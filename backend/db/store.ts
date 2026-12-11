import fs from 'fs';
import path from 'path';
import type { DatabaseStore, SafeUser, User } from '../types.ts';
import { createInitialSeedData } from './seedData.ts';

const DATA_DIR = path.resolve(process.cwd(), 'backend', 'data');
const STORE_PATH = path.join(DATA_DIR, 'store.json');

let memoryStore: DatabaseStore | null = null;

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
    recalculateFoodRatings(parsed);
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
