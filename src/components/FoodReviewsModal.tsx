import { MessageSquare, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { apiRequest } from '../services/api';
import type { FoodItem, Review } from '../types';
import { DishImage } from './DishImage';
import { StarRating } from './StarRating';

interface FoodReviewsModalProps {
  food: FoodItem | null;
  onClose: () => void;
  onAddToCart: (food: FoodItem) => void;
}

export function FoodReviewsModal({
  food,
  onClose,
  onAddToCart,
}: FoodReviewsModalProps) {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [sort, setSort] = useState<'newest' | 'highest' | 'lowest'>('newest');
  const [loading, setLoading] = useState(false);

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

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-[#0F281E]/60 backdrop-blur-xs"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="relative z-10 w-full max-w-2xl bg-[#FAF8F3] rounded-2xl border border-[#E4DDD0] shadow-2xl overflow-hidden max-h-[88vh] flex flex-col">
        <div className="p-6 border-b border-[#E4DDD0] flex items-start justify-between gap-4 bg-white">
          <div className="flex items-center gap-4">
            <DishImage
              src={food.image}
              alt={food.name}
              className="w-16 h-16 rounded-lg object-cover shrink-0 border border-[#E4DDD0]"
            />
            <div>
              <p className="text-xs text-[#6B7971]">
                {food.categoryName} · {food.dietaryTag}
              </p>
              <h3 className="font-display text-xl font-bold text-[#0F281E]">
                {food.name}
              </h3>
              <div className="mt-1 flex items-center gap-2 text-xs text-[#4A5A52]">
                <StarRating rating={food.avgRating} />
                <span className="font-mono-tabular font-semibold text-[#0F281E]">
                  {food.avgRating > 0 ? food.avgRating.toFixed(1) : 'New'}
                </span>
                <span>·</span>
                <span>{food.reviewCount} verified reviews</span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-[#4A5A52] hover:bg-[#EFE9DC] transition-colors"
            aria-label="Close reviews modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-6 py-3 bg-[#F4EFE6] border-b border-[#E4DDD0] flex items-center justify-between gap-4">
          <span className="text-xs font-medium text-[#4A5A52]">
            Reviews are written exclusively by guests who ordered this dish.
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

        <div className="p-6 overflow-y-auto flex-1 space-y-4">
          {loading ? (
            <p className="text-sm text-[#5A6B62] py-8 text-center">Loading guest reviews...</p>
          ) : reviews.length === 0 ? (
            <div className="py-10 text-center space-y-2">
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

        <div className="px-6 py-4 bg-white border-t border-[#E4DDD0] flex items-center justify-between gap-4">
          <div>
            <span className="text-xs text-[#6B7971] block">Price</span>
            <span className="font-mono-tabular text-lg font-bold text-[#0F281E]">
              ${food.price.toFixed(2)}
            </span>
          </div>
          <button
            type="button"
            onClick={() => {
              onAddToCart(food);
              onClose();
            }}
            className="px-5 py-2.5 rounded-lg bg-[#0F281E] text-[#FAF8F3] text-sm font-medium hover:bg-[#193F30] transition-colors"
          >
            Add to Cart
          </button>
        </div>
      </div>
    </div>
  );
}
