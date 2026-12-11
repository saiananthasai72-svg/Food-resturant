import { Clock, Heart, MessageSquare, Minus, Plus, ShoppingBag, X } from 'lucide-react';
import { motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { useWishlist } from '../context/WishlistContext';
import { apiRequest } from '../services/api';
import type { FoodItem, Review } from '../types';
import { DishImage } from './DishImage';
import { StarRating } from './StarRating';

interface FoodDetailsModalProps {
  food: FoodItem | null;
  onClose: () => void;
  onAddToCart: (food: FoodItem, quantity: number) => void;
}

export function FoodDetailsModal({
  food,
  onClose,
  onAddToCart,
}: FoodDetailsModalProps) {
  const { isWishlisted, toggleWishlist } = useWishlist();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [sort, setSort] = useState<'newest' | 'highest' | 'lowest'>('newest');
  const [loading, setLoading] = useState(false);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    setQuantity(1);
  }, [food?.id]);

  useEffect(() => {
    if (!food) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [food, onClose]);

  useEffect(() => {
    if (!food) return;
    let cancelled = false;
    setLoading(true);
    apiRequest<{ reviews: Review[] }>(`/reviews?foodId=${food.id}&sort=${sort}`)
      .then((data) => {
        if (!cancelled) setReviews(data.reviews);
      })
      .catch(() => {
        if (!cancelled) setReviews([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [food, sort]);

  if (!food) return null;

  const saved = isWishlisted(food.id);
  const hasDiscount = food.isSpecialOffer && food.discountPercent > 0;
  const effectivePrice = hasDiscount
    ? Math.round(food.price * (1 - food.discountPercent / 100) * 100) / 100
    : food.price;

  const hasStock = food.stockQuantity !== null && food.stockQuantity !== undefined;
  const maxSelectable = hasStock ? Math.max(0, food.stockQuantity ?? 0) : 25;
  const isOutOfStock = !food.isAvailable || (hasStock && maxSelectable <= 0);
  const isLowStock =
    hasStock && maxSelectable > 0 && maxSelectable <= (food.lowStockThreshold ?? 5);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="food-details-title"
    >
      <div
        className="fixed inset-0 bg-[#0F281E]/65 backdrop-blur-xs"
        onClick={onClose}
        aria-hidden="true"
      />
      <motion.div
        initial={{ opacity: 0, y: 14, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.2 }}
        className="relative z-10 w-full max-w-3xl bg-[#FAF8F3] rounded-2xl border border-[#E4DDD0] shadow-2xl overflow-hidden max-h-[90vh] flex flex-col"
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 z-20 p-2 rounded-lg bg-white/95 text-[#0F281E] border border-[#E4DDD0] hover:bg-[#EFE9DC] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C6973F]"
          aria-label="Close dish details"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="overflow-y-auto flex-1">
          {/* Dish Detail Hero Split */}
          <div className="grid grid-cols-1 md:grid-cols-12 bg-white border-b border-[#E4DDD0]">
            <div className="md:col-span-5 relative aspect-[4/3] md:aspect-auto md:min-h-[260px] bg-[#14281E]">
              <DishImage
                src={food.image}
                alt={food.name}
                className="w-full h-full object-cover"
              />
              {hasDiscount && (
                <div className="absolute top-3 left-3 bg-[#0F281E]/90 text-[#FAF8F3] px-2.5 py-1 rounded text-xs font-mono-tabular font-semibold">
                  Save {food.discountPercent}%
                </div>
              )}
            </div>

            <div className="md:col-span-7 p-6 pr-12 flex flex-col justify-between space-y-4">
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#6B7971]">
                  <span>{food.categoryName}</span>
                  <span aria-hidden="true">·</span>
                  <span>{food.dietaryTag}</span>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1 font-mono-tabular">
                    <Clock className="w-3.5 h-3.5 text-[#B58428]" />
                    {food.prepTimeMinutes} min
                  </span>
                </div>

                <h2
                  id="food-details-title"
                  className="font-display text-2xl sm:text-3xl font-bold text-[#0F281E] leading-tight"
                >
                  {food.name}
                </h2>

                <div className="flex items-center gap-2 text-xs text-[#4A5A52]">
                  <StarRating rating={food.avgRating} />
                  <span className="font-mono-tabular font-semibold text-[#0F281E]">
                    {food.avgRating > 0 ? food.avgRating.toFixed(1) : 'New'}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{food.reviewCount} verified reviews</span>
                </div>

                <p className="text-sm text-[#4A5A52] leading-relaxed pt-1">
                  {food.description}
                </p>

                {hasStock && (
                  <p
                    className={`text-xs font-mono-tabular font-semibold ${
                      isOutOfStock
                        ? 'text-red-700'
                        : isLowStock
                          ? 'text-amber-700'
                          : 'text-[#163829]'
                    }`}
                  >
                    {isOutOfStock
                      ? 'Currently out of stock'
                      : isLowStock
                        ? `Low stock alert · Only ${maxSelectable} portion(s) remaining`
                        : `${maxSelectable} portions available`}
                  </p>
                )}
              </div>

              {/* Price & Purchase Controls */}
              <div className="pt-4 border-t border-[#EFE9DC] flex flex-wrap items-center justify-between gap-4">
                <div>
                  <span className="text-xs text-[#6B7971] block">Price</span>
                  {hasDiscount ? (
                    <div className="flex items-baseline gap-2">
                      <span className="text-sm text-[#8E9992] line-through font-mono-tabular">
                        ${food.price.toFixed(2)}
                      </span>
                      <span className="font-mono-tabular text-2xl font-bold text-[#0F281E]">
                        ${effectivePrice.toFixed(2)}
                      </span>
                    </div>
                  ) : (
                    <span className="font-mono-tabular text-2xl font-bold text-[#0F281E]">
                      ${food.price.toFixed(2)}
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => toggleWishlist(food)}
                    aria-pressed={saved}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg border text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      saved
                        ? 'border-[#C6973F] bg-[#FAF3E3] text-[#0F281E]'
                        : 'border-[#D4CBB8] text-[#0F281E] hover:bg-[#F4EFE6]'
                    }`}
                  >
                    <Heart
                      className={`w-4 h-4 ${
                        saved ? 'fill-[#C6973F] text-[#C6973F]' : 'text-[#6B7971]'
                      }`}
                    />
                    <span>{saved ? 'Saved' : 'Wishlist'}</span>
                  </button>

                  {!isOutOfStock && (
                    <div className="inline-flex items-center border border-[#D4CBB8] rounded-lg bg-[#FAF8F3]">
                      <button
                        type="button"
                        onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                        className="p-2 text-[#0F281E] hover:bg-[#EFE9DC] rounded-l-lg"
                        aria-label="Decrease quantity"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="px-3 text-xs font-mono-tabular font-bold text-[#0F281E]">
                        {quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => setQuantity((q) => Math.min(maxSelectable, q + 1))}
                        className="p-2 text-[#0F281E] hover:bg-[#EFE9DC] rounded-r-lg"
                        aria-label="Increase quantity"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}

                  <button
                    type="button"
                    disabled={isOutOfStock}
                    onClick={() => {
                      onAddToCart(food, quantity);
                      onClose();
                    }}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#0F281E] text-[#FAF8F3] text-xs font-semibold hover:bg-[#193F30] disabled:bg-[#B8C0BB] disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0"
                  >
                    <ShoppingBag className="w-4 h-4 text-[#C6973F]" />
                    <span>
                      {isOutOfStock
                        ? 'Out of Stock'
                        : `Add · $${(effectivePrice * quantity).toFixed(2)}`}
                    </span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Guest Reviews Sub-Section */}
          <div className="px-6 py-3.5 bg-[#F4EFE6] border-b border-[#E4DDD0] flex flex-wrap items-center justify-between gap-4">
            <span className="text-xs font-medium text-[#4A5A52]">
              Customer Reviews · Written exclusively by verified FoodieHub orders
            </span>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as 'newest' | 'highest' | 'lowest')}
              className="text-xs font-medium bg-white border border-[#D4CBB8] rounded-lg px-3 py-1.5 text-[#0F281E] focus:outline-none focus:ring-2 focus:ring-[#C6973F]"
              aria-label="Sort dish reviews"
            >
              <option value="newest">Newest First</option>
              <option value="highest">Highest Rated</option>
              <option value="lowest">Lowest Rated</option>
            </select>
          </div>

          <div className="p-6 space-y-4">
            {loading ? (
              <div className="space-y-3">
                {[1, 2].map((i) => (
                  <div key={i} className="h-24 rounded-xl bg-[#EFE9DC] animate-pulse" />
                ))}
              </div>
            ) : reviews.length === 0 ? (
              <div className="py-8 text-center space-y-2">
                <MessageSquare className="w-8 h-8 text-[#C6973F]/60 mx-auto" />
                <p className="text-sm font-medium text-[#0F281E]">No reviews yet for this dish</p>
                <p className="text-xs text-[#5A6B62]">
                  Order this item to be the first verified guest to share tasting notes.
                </p>
              </div>
            ) : (
              reviews.map((review) => (
                <article
                  key={review.id}
                  className="p-4 rounded-xl bg-white border border-[#E4DDD0] space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-sm">
                      <span className="font-semibold text-[#0F281E]">
                        {review.customerName}
                      </span>
                      <span className="text-xs text-[#6B7971]">· Verified Purchase</span>
                    </div>
                    <time className="text-xs text-[#6B7971] font-mono-tabular">
                      {new Date(review.createdAt).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                    </time>
                  </div>
                  <StarRating rating={review.rating} size="sm" />
                  <p className="text-sm text-[#2E4237] leading-relaxed">{review.comment}</p>
                </article>
              ))
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
}
