import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import type { Request, Response } from 'express';
import { getStore, saveStore } from '../db/store.ts';
import type { Category, FoodItem } from '../types.ts';
import { isNonEmptyString, isSafeImageUrl, slugify } from '../utils/validation.ts';

const UPLOADS_DIR = path.resolve(process.cwd(), 'public', 'uploads');
const DEFAULT_FOOD_IMAGE = '/src/assets/images/hero_foodiehub_dining_1796997685075.jpg';

export function listCategories(_req: Request, res: Response): void {
  const store = getStore();
  const categories = [...store.categories].sort((a, b) => a.displayOrder - b.displayOrder);
  const counts = new Map<string, number>();
  for (const food of store.foods) {
    counts.set(food.categoryId, (counts.get(food.categoryId) || 0) + 1);
  }
  res.json({
    categories: categories.map((c) => ({
      ...c,
      itemCount: counts.get(c.id) || 0,
    })),
  });
}

export function createCategory(req: Request, res: Response): void {
  const { name, description } = req.body ?? {};
  if (!isNonEmptyString(name, 60)) {
    res.status(400).json({ error: 'Category name is required (max 60 characters).' });
    return;
  }
  const store = getStore();
  const trimmedName = name.trim();
  const slug = slugify(trimmedName);
  if (store.categories.some((c) => c.slug === slug || c.name.toLowerCase() === trimmedName.toLowerCase())) {
    res.status(409).json({ error: 'A category with this name already exists.' });
    return;
  }

  const category: Category = {
    id: `cat-${crypto.randomUUID().slice(0, 8)}`,
    name: trimmedName,
    slug,
    description: typeof description === 'string' ? description.trim().slice(0, 240) : '',
    displayOrder: store.categories.length + 1,
    createdAt: new Date().toISOString(),
  };

  store.categories.push(category);
  saveStore(store);
  res.status(201).json({ category });
}

export function updateCategory(req: Request, res: Response): void {
  const { id } = req.params;
  const { name, description } = req.body ?? {};
  if (!isNonEmptyString(name, 60)) {
    res.status(400).json({ error: 'Category name is required.' });
    return;
  }
  const store = getStore();
  const category = store.categories.find((c) => c.id === id);
  if (!category) {
    res.status(404).json({ error: 'Category not found.' });
    return;
  }

  const trimmedName = name.trim();
  const slug = slugify(trimmedName);
  if (store.categories.some((c) => c.id !== id && c.slug === slug)) {
    res.status(409).json({ error: 'Another category already uses this name.' });
    return;
  }

  category.name = trimmedName;
  category.slug = slug;
  if (typeof description === 'string') {
    category.description = description.trim().slice(0, 240);
  }
  for (const food of store.foods) {
    if (food.categoryId === category.id) {
      food.categoryName = category.name;
    }
  }
  saveStore(store);
  res.json({ category });
}

export function deleteCategory(req: Request, res: Response): void {
  const { id } = req.params;
  const store = getStore();
  const idx = store.categories.findIndex((c) => c.id === id);
  if (idx === -1) {
    res.status(404).json({ error: 'Category not found.' });
    return;
  }
  if (store.foods.some((f) => f.categoryId === id)) {
    res.status(400).json({ error: 'Move or delete food items in this category before removing it.' });
    return;
  }
  store.categories.splice(idx, 1);
  saveStore(store);
  res.json({ success: true });
}

export function listFoods(req: Request, res: Response): void {
  const store = getStore();
  const search = typeof req.query.search === 'string' ? req.query.search.trim().toLowerCase() : '';
  const category = typeof req.query.category === 'string' ? req.query.category.trim().toLowerCase() : '';
  const sort = typeof req.query.sort === 'string' ? req.query.sort.trim() : 'popular';
  const includeUnavailable = req.query.includeUnavailable === 'true';

  let items = store.foods.filter((f) => includeUnavailable || f.isAvailable);

  if (category && category !== 'all') {
    items = items.filter(
      (f) =>
        f.categoryId.toLowerCase() === category ||
        f.categoryName.toLowerCase() === category ||
        slugify(f.categoryName) === category,
    );
  }

  if (search) {
    items = items.filter(
      (f) =>
        f.name.toLowerCase().includes(search) ||
        f.description.toLowerCase().includes(search) ||
        f.categoryName.toLowerCase().includes(search) ||
        f.dietaryTag.toLowerCase().includes(search),
    );
  }

  items = [...items];
  switch (sort) {
    case 'rating':
      items.sort((a, b) => b.avgRating - a.avgRating || b.reviewCount - a.reviewCount);
      break;
    case 'price-asc':
      items.sort((a, b) => a.price - b.price);
      break;
    case 'price-desc':
      items.sort((a, b) => b.price - a.price);
      break;
    case 'newest':
      items.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      break;
    case 'popular':
    default:
      items.sort((a, b) => {
        if (a.isPopular !== b.isPopular) return a.isPopular ? -1 : 1;
        return b.avgRating - a.avgRating || b.reviewCount - a.reviewCount;
      });
      break;
  }

  res.json({ foods: items });
}

export function getFoodById(req: Request, res: Response): void {
  const { id } = req.params;
  const store = getStore();
  const food = store.foods.find((f) => f.id === id);
  if (!food) {
    res.status(404).json({ error: 'Food item not found.' });
    return;
  }
  const reviews = store.reviews
    .filter((r) => r.foodId === id && r.status === 'published')
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  res.json({ food, reviews });
}

export function createFood(req: Request, res: Response): void {
  const {
    name,
    description,
    price,
    categoryId,
    image,
    isPopular,
    isSpecialOffer,
    discountPercent,
    isAvailable,
    prepTimeMinutes,
    dietaryTag,
    stockQuantity,
    lowStockThreshold,
  } = req.body ?? {};

  if (!isNonEmptyString(name, 100)) {
    res.status(400).json({ error: 'Dish name is required (max 100 characters).' });
    return;
  }
  if (!isNonEmptyString(description, 500)) {
    res.status(400).json({ error: 'Dish description is required.' });
    return;
  }
  const numericPrice = Number(price);
  if (!Number.isFinite(numericPrice) || numericPrice <= 0 || numericPrice > 1000) {
    res.status(400).json({ error: 'Price must be a valid positive number.' });
    return;
  }

  const store = getStore();
  const category = store.categories.find((c) => c.id === categoryId);
  if (!category) {
    res.status(400).json({ error: 'Please select a valid category.' });
    return;
  }

  const finalImage = isSafeImageUrl(image) ? image.trim() : DEFAULT_FOOD_IMAGE;
  const discount = Number(discountPercent);

  let parsedStock: number | null = null;
  let parsedThreshold: number | null = null;
  if (stockQuantity !== undefined && stockQuantity !== null && stockQuantity !== '') {
    const s = Number(stockQuantity);
    if (!Number.isFinite(s) || s < 0) {
      res.status(400).json({ error: 'Stock quantity must be 0 or greater.' });
      return;
    }
    parsedStock = Math.min(9999, Math.floor(s));
    const t = Number(lowStockThreshold);
    parsedThreshold =
      lowStockThreshold !== undefined && lowStockThreshold !== null && lowStockThreshold !== '' && Number.isFinite(t)
        ? Math.max(1, Math.min(999, Math.floor(t)))
        : 5;
  }

  const newFood: FoodItem = {
    id: `food-${crypto.randomUUID().slice(0, 8)}`,
    name: name.trim(),
    description: description.trim(),
    price: Math.round(numericPrice * 100) / 100,
    categoryId: category.id,
    categoryName: category.name,
    image: finalImage,
    isPopular: Boolean(isPopular),
    isSpecialOffer: Boolean(isSpecialOffer),
    discountPercent: Number.isFinite(discount) ? Math.min(70, Math.max(0, Math.round(discount))) : 0,
    isAvailable: isAvailable !== false,
    prepTimeMinutes: Math.max(5, Math.min(120, Number(prepTimeMinutes) || 18)),
    dietaryTag: typeof dietaryTag === 'string' && dietaryTag.trim() ? dietaryTag.trim().slice(0, 32) : 'Chef Selection',
    stockQuantity: parsedStock,
    lowStockThreshold: parsedThreshold,
    avgRating: 0,
    reviewCount: 0,
    createdAt: new Date().toISOString(),
  };

  store.foods.unshift(newFood);
  saveStore(store);
  res.status(201).json({ food: newFood });
}

export function updateFood(req: Request, res: Response): void {
  const { id } = req.params;
  const store = getStore();
  const food = store.foods.find((f) => f.id === id);
  if (!food) {
    res.status(404).json({ error: 'Food item not found.' });
    return;
  }

  const {
    name,
    description,
    price,
    categoryId,
    image,
    isPopular,
    isSpecialOffer,
    discountPercent,
    isAvailable,
    prepTimeMinutes,
    dietaryTag,
    stockQuantity,
    lowStockThreshold,
  } = req.body ?? {};

  if (name !== undefined) {
    if (!isNonEmptyString(name, 100)) {
      res.status(400).json({ error: 'Invalid dish name.' });
      return;
    }
    food.name = name.trim();
  }

  if (description !== undefined) {
    if (!isNonEmptyString(description, 500)) {
      res.status(400).json({ error: 'Invalid dish description.' });
      return;
    }
    food.description = description.trim();
  }

  if (price !== undefined) {
    const numericPrice = Number(price);
    if (!Number.isFinite(numericPrice) || numericPrice <= 0 || numericPrice > 1000) {
      res.status(400).json({ error: 'Price must be a valid positive number.' });
      return;
    }
    food.price = Math.round(numericPrice * 100) / 100;
  }

  if (categoryId !== undefined) {
    const category = store.categories.find((c) => c.id === categoryId);
    if (!category) {
      res.status(400).json({ error: 'Invalid category.' });
      return;
    }
    food.categoryId = category.id;
    food.categoryName = category.name;
  }

  if (image !== undefined) {
    if (!isSafeImageUrl(image)) {
      res.status(400).json({ error: 'Invalid image path or URL.' });
      return;
    }
    food.image = image.trim();
  }

  if (isPopular !== undefined) food.isPopular = Boolean(isPopular);
  if (isSpecialOffer !== undefined) food.isSpecialOffer = Boolean(isSpecialOffer);
  if (discountPercent !== undefined) {
    const d = Number(discountPercent);
    food.discountPercent = Number.isFinite(d) ? Math.min(70, Math.max(0, Math.round(d))) : 0;
  }
  if (isAvailable !== undefined) food.isAvailable = Boolean(isAvailable);
  if (prepTimeMinutes !== undefined) {
    food.prepTimeMinutes = Math.max(5, Math.min(120, Number(prepTimeMinutes) || 18));
  }
  if (dietaryTag !== undefined && typeof dietaryTag === 'string') {
    food.dietaryTag = dietaryTag.trim().slice(0, 32) || 'Chef Selection';
  }
  if (stockQuantity !== undefined) {
    if (stockQuantity === null || stockQuantity === '') {
      food.stockQuantity = null;
      food.lowStockThreshold = null;
    } else {
      const s = Number(stockQuantity);
      if (!Number.isFinite(s) || s < 0) {
        res.status(400).json({ error: 'Stock quantity must be 0 or greater.' });
        return;
      }
      food.stockQuantity = Math.min(9999, Math.floor(s));
      if (food.lowStockThreshold == null && lowStockThreshold === undefined) {
        food.lowStockThreshold = 5;
      }
    }
  }
  if (lowStockThreshold !== undefined) {
    if (lowStockThreshold === null || lowStockThreshold === '') {
      food.lowStockThreshold = food.stockQuantity != null ? 5 : null;
    } else {
      const t = Number(lowStockThreshold);
      if (Number.isFinite(t)) {
        food.lowStockThreshold = Math.max(1, Math.min(999, Math.floor(t)));
      }
    }
  }

  saveStore(store);
  res.json({ food });
}

export function deleteFood(req: Request, res: Response): void {
  const { id } = req.params;
  const store = getStore();
  const idx = store.foods.findIndex((f) => f.id === id);
  if (idx === -1) {
    res.status(404).json({ error: 'Food item not found.' });
    return;
  }
  store.foods.splice(idx, 1);
  saveStore(store);
  res.json({ success: true });
}

export function uploadFoodImage(req: Request, res: Response): void {
  const { dataUrl } = req.body ?? {};
  if (typeof dataUrl !== 'string') {
    res.status(400).json({ error: 'Image data is required.' });
    return;
  }

  const match = /^data:image\/(png|jpeg|jpg|webp);base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl.trim());
  if (!match) {
    res.status(400).json({ error: 'Only PNG, JPEG, or WebP images are supported.' });
    return;
  }

  const ext = match[1] === 'jpg' ? 'jpeg' : match[1];
  const buffer = Buffer.from(match[2], 'base64');
  if (buffer.length === 0 || buffer.length > 5 * 1024 * 1024) {
    res.status(400).json({ error: 'Image must be smaller than 5 MB.' });
    return;
  }

  // Verify magic bytes match declared image format
  const isPng = buffer.length >= 8 && buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4e && buffer[3] === 0x47;
  const isJpeg = buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  const isWebp =
    buffer.length >= 12 &&
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP';

  if ((ext === 'png' && !isPng) || (ext === 'jpeg' && !isJpeg) || (ext === 'webp' && !isWebp)) {
    res.status(400).json({ error: 'Uploaded file signature does not match an image format.' });
    return;
  }

  if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  }

  const fileName = `dish-${crypto.randomUUID()}.${ext === 'jpeg' ? 'jpg' : ext}`;
  const resolvedPath = path.resolve(UPLOADS_DIR, fileName);
  if (!resolvedPath.startsWith(UPLOADS_DIR + path.sep)) {
    res.status(400).json({ error: 'Invalid upload path.' });
    return;
  }

  fs.writeFileSync(resolvedPath, buffer);
  res.status(201).json({ imageUrl: `/uploads/${fileName}` });
}
