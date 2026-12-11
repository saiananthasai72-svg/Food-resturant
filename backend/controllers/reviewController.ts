import crypto from 'crypto';
import type { Request, Response } from 'express';
import { getStore, saveStore } from '../db/store.ts';
import type { AuthenticatedRequest } from '../middleware/auth.ts';
import type { Review } from '../types.ts';
import { isNonEmptyString } from '../utils/validation.ts';

export function listReviews(req: AuthenticatedRequest, res: Response): void {
  const store = getStore();
  const foodId = typeof req.query.foodId === 'string' ? req.query.foodId.trim() : '';
  const sort = typeof req.query.sort === 'string' ? req.query.sort.trim() : 'newest';
  const includeHidden = req.query.includeHidden === 'true' && req.user?.role === 'manager';

  let reviews = store.reviews.filter((r) => includeHidden || r.status === 'published');
  if (foodId) {
    reviews = reviews.filter((r) => r.foodId === foodId);
  }

  reviews = [...reviews];
  switch (sort) {
    case 'highest':
      reviews.sort((a, b) => b.rating - a.rating || new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      break;
    case 'lowest':
      reviews.sort((a, b) => a.rating - b.rating || new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      break;
    case 'newest':
    default:
      reviews.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      break;
  }

  const published = store.reviews.filter((r) => r.status === 'published');
  const overallAverage =
    published.length > 0
      ? Math.round((published.reduce((sum, r) => sum + r.rating, 0) / published.length) * 10) / 10
      : 0;

  const highestRatedFoods = [...store.foods]
    .filter((f) => f.isAvailable && f.reviewCount > 0)
    .sort((a, b) => b.avgRating - a.avgRating || b.reviewCount - a.reviewCount)
    .slice(0, 4);

  res.json({
    reviews,
    overallAverage,
    totalPublished: published.length,
    highestRatedFoods,
  });
}

export function getEligibleReviewItems(req: AuthenticatedRequest, res: Response): void {
  if (!req.user) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  const store = getStore();
  const customerOrders = store.orders
    .filter((o) => o.userId === req.user!.id && o.status !== 'Cancelled')
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  const eligible: {
    orderId: string;
    orderNumber: string;
    orderedAt: string;
    orderStatus: string;
    foodId: string;
    foodName: string;
    image: string;
  }[] = [];

  for (const order of customerOrders) {
    for (const item of order.items) {
      const alreadyReviewed = store.reviews.some(
        (r) => r.orderId === order.id && r.foodId === item.foodId && r.userId === req.user!.id,
      );
      if (!alreadyReviewed) {
        eligible.push({
          orderId: order.id,
          orderNumber: order.orderNumber,
          orderedAt: order.createdAt,
          orderStatus: order.status,
          foodId: item.foodId,
          foodName: item.name,
          image: item.image,
        });
      }
    }
  }

  res.json({ eligible });
}

export function createReview(req: AuthenticatedRequest, res: Response): void {
  if (!req.user) {
    res.status(401).json({ error: 'Please sign in to leave a review.' });
    return;
  }

  const { foodId, orderId, rating, comment } = req.body ?? {};

  if (typeof foodId !== 'string' || typeof orderId !== 'string') {
    res.status(400).json({ error: 'Order and dish selection are required.' });
    return;
  }

  const numericRating = Math.round(Number(rating));
  if (!Number.isInteger(numericRating) || numericRating < 1 || numericRating > 5) {
    res.status(400).json({ error: 'Rating must be between 1 and 5 stars.' });
    return;
  }

  if (!isNonEmptyString(comment, 800) || comment.trim().length < 5) {
    res.status(400).json({ error: 'Please write a short review (at least 5 characters).' });
    return;
  }

  const store = getStore();
  const order = store.orders.find((o) => o.id === orderId && o.userId === req.user!.id);
  if (!order) {
    res.status(403).json({ error: 'Only customers who purchased this dish can submit a review.' });
    return;
  }
  if (order.status === 'Cancelled') {
    res.status(400).json({ error: 'Cancelled orders cannot be reviewed.' });
    return;
  }

  const orderedItem = order.items.find((i) => i.foodId === foodId);
  if (!orderedItem) {
    res.status(403).json({ error: 'This dish was not part of the selected order.' });
    return;
  }

  const duplicate = store.reviews.some(
    (r) => r.orderId === order.id && r.foodId === foodId && r.userId === req.user!.id,
  );
  if (duplicate) {
    res.status(409).json({ error: 'You have already reviewed this dish for this order.' });
    return;
  }

  const food = store.foods.find((f) => f.id === foodId);
  const newReview: Review = {
    id: `rev-${crypto.randomUUID().slice(0, 8)}`,
    foodId,
    foodName: food?.name || orderedItem.name,
    orderId: order.id,
    userId: req.user.id,
    customerName: req.user.fullName,
    rating: numericRating,
    comment: comment.trim(),
    status: 'published',
    createdAt: new Date().toISOString(),
  };

  store.reviews.unshift(newReview);
  saveStore(store);

  res.status(201).json({ review: newReview });
}

export function moderateReview(req: Request, res: Response): void {
  const { id } = req.params;
  const { status } = req.body ?? {};
  if (status !== 'published' && status !== 'hidden') {
    res.status(400).json({ error: 'Invalid review status.' });
    return;
  }

  const store = getStore();
  const review = store.reviews.find((r) => r.id === id);
  if (!review) {
    res.status(404).json({ error: 'Review not found.' });
    return;
  }

  review.status = status;
  saveStore(store);
  res.json({ review });
}

export function deleteReview(req: Request, res: Response): void {
  const { id } = req.params;
  const store = getStore();
  const idx = store.reviews.findIndex((r) => r.id === id);
  if (idx === -1) {
    res.status(404).json({ error: 'Review not found.' });
    return;
  }
  store.reviews.splice(idx, 1);
  saveStore(store);
  res.json({ success: true });
}
