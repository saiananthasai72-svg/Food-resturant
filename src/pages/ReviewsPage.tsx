import { Award, CheckCircle2, Star } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { DishImage } from '../components/DishImage';
import { StarRating } from '../components/StarRating';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { apiRequest } from '../services/api';
import type { AppRoute, EligibleReviewItem, FoodItem, Review } from '../types';

interface ReviewsPageProps {
  onNavigate: (route: AppRoute) => void;
}

export function ReviewsPage({ onNavigate }: ReviewsPageProps) {
  const { isAuthenticated, user } = useAuth();
  const { addItem } = useCart();
  const { showToast } = useToast();

  const [reviews, setReviews] = useState<Review[]>([]);
  const [highestRated, setHighestRated] = useState<FoodItem[]>([]);
  const [overallAverage, setOverallAverage] = useState<number>(0);
  const [totalPublished, setTotalPublished] = useState<number>(0);
  const [sort, setSort] = useState<'newest' | 'highest' | 'lowest'>('newest');
  const [loading, setLoading] = useState(true);

  const [eligibleItems, setEligibleItems] = useState<EligibleReviewItem[]>([]);
  const [selectedEligibleKey, setSelectedEligibleKey] = useState<string>('');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submitStatus, setSubmitStatus] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const loadReviews = useCallback(async () => {
    setLoading(true);
    try {
      const data = await apiRequest<{
        reviews: Review[];
        overallAverage: number;
        totalPublished: number;
        highestRatedFoods: FoodItem[];
      }>(`/reviews?sort=${sort}`);
      setReviews(data.reviews);
      setOverallAverage(data.overallAverage);
      setTotalPublished(data.totalPublished);
      setHighestRated(data.highestRatedFoods);
    } finally {
      setLoading(false);
    }
  }, [sort]);

  const loadEligible = useCallback(async () => {
    if (!isAuthenticated || user?.role === 'manager') {
      setEligibleItems([]);
      return;
    }
    try {
      const data = await apiRequest<{ eligible: EligibleReviewItem[] }>('/reviews/eligible');
      setEligibleItems(data.eligible);
      if (data.eligible.length > 0) {
        setSelectedEligibleKey(`${data.eligible[0].orderId}::${data.eligible[0].foodId}`);
      } else {
        setSelectedEligibleKey('');
      }
    } catch {
      setEligibleItems([]);
    }
  }, [isAuthenticated, user?.role]);

  useEffect(() => {
    loadReviews();
  }, [loadReviews]);

  useEffect(() => {
    loadEligible();
  }, [loadEligible]);

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEligibleKey) return;
    const [orderId, foodId] = selectedEligibleKey.split('::');
    setSubmitStatus(null);
    setSubmitting(true);
    try {
      await apiRequest('/reviews', {
        method: 'POST',
        body: JSON.stringify({ orderId, foodId, rating, comment }),
      });
      setComment('');
      setRating(5);
      setSubmitStatus({ type: 'ok', text: 'Thank you! Your verified review has been published.' });
      showToast('Verified review published.', { type: 'success' });
      await Promise.all([loadReviews(), loadEligible()]);
    } catch (err) {
      setSubmitStatus({
        type: 'err',
        text: err instanceof Error ? err.message : 'Unable to submit review.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-14">
      {/* Header & Overall Score */}
      <div className="bg-[#0F281E] text-[#FAF8F3] rounded-2xl p-8 lg:p-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2 max-w-xl">
          <p className="text-xs font-semibold text-[#C6973F] tracking-wide">
            Verified Guest Feedback
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold">
            Food Ratings & Guest Reviews
          </h1>
          <p className="text-sm text-[#C7D1CB]">
            Every rating on FoodieHub comes strictly from customers who ordered and tasted the dish.
          </p>
        </div>

        <div className="bg-[#163829] border border-[#285641] rounded-xl px-6 py-5 flex items-center gap-5 shrink-0">
          <div>
            <p className="font-mono-tabular text-4xl font-bold text-[#FAF8F3]">
              {overallAverage > 0 ? overallAverage.toFixed(1) : '—'}
            </p>
            <p className="text-xs text-[#C7D1CB] mt-0.5">out of 5.0</p>
          </div>
          <div className="space-y-1">
            <StarRating rating={overallAverage} size="md" />
            <p className="text-xs font-mono-tabular text-[#C6973F]">
              {totalPublished} verified reviews
            </p>
          </div>
        </div>
      </div>

      {/* Highest-Rated Dishes Section */}
      <section className="space-y-6">
        <div className="flex items-center gap-2.5">
          <Award className="w-5 h-5 text-[#C6973F]" />
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0F281E]">
            Highest-Rated Dishes
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {highestRated.map((food) => (
            <div
              key={food.id}
              className="bg-white rounded-xl border border-[#E4DDD0] overflow-hidden flex flex-col"
            >
              <div className="aspect-[4/3] overflow-hidden bg-[#14281E]">
                <DishImage
                  src={food.image}
                  alt={food.name}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                <div>
                  <p className="text-xs text-[#6B7971]">{food.categoryName}</p>
                  <h3 className="font-display text-base font-bold text-[#0F281E] leading-snug mt-0.5">
                    {food.name}
                  </h3>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-[#EFE9DC]">
                  <div className="flex items-center gap-1.5 text-xs">
                    <Star className="w-3.5 h-3.5 fill-[#C6973F] text-[#C6973F]" />
                    <span className="font-mono-tabular font-bold text-[#0F281E]">
                      {food.avgRating.toFixed(1)}
                    </span>
                    <span className="text-[#6B7971]">({food.reviewCount})</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => addItem(food)}
                    className="text-xs font-semibold text-[#0F281E] hover:text-[#B58428]"
                  >
                    + Add (${food.price.toFixed(2)})
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Write a Verified Review + Latest Reviews */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-4 bg-white rounded-2xl border border-[#E4DDD0] p-6 space-y-4">
          <h2 className="font-display text-xl font-bold text-[#0F281E]">
            Share Your Experience
          </h2>

          {!isAuthenticated ? (
            <div className="space-y-3 text-sm text-[#4A5A52]">
              <p>
                Only customers who purchased a dish can write a verified review. Sign in after placing an order to rate your dishes.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('login')}
                className="w-full py-2.5 px-4 rounded-lg bg-[#0F281E] text-[#FAF8F3] text-sm font-semibold hover:bg-[#193F30]"
              >
                Customer Sign In
              </button>
            </div>
          ) : eligibleItems.length === 0 ? (
            <div className="space-y-3 text-sm text-[#4A5A52]">
              <div className="p-3.5 rounded-lg bg-[#F4EFE6] border border-[#E4DDD0] flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#163829] shrink-0 mt-0.5" />
                <p className="text-xs leading-relaxed">
                  You have reviewed all dishes from your past orders—or haven’t placed an order yet. Order any dish to unlock a verified review slot.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('menu')}
                className="w-full py-2.5 px-4 rounded-lg bg-[#C6973F] text-[#0F281E] text-sm font-semibold hover:bg-[#D5A74F]"
              >
                Order from Menu
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmitReview} className="space-y-4">
              {submitStatus && (
                <div
                  role={submitStatus.type === 'err' ? 'alert' : 'status'}
                  className={`p-3 rounded-lg text-xs font-medium ${
                    submitStatus.type === 'ok'
                      ? 'bg-[#E9F2EC] text-[#163829] border border-[#C8DEC9]'
                      : 'bg-red-50 text-red-800 border border-red-200'
                  }`}
                >
                  {submitStatus.text}
                </div>
              )}

              <div>
                <label htmlFor="eligible-dish" className="block text-xs font-semibold text-[#2E4237] mb-1.5">
                  Select Purchased Dish
                </label>
                <select
                  id="eligible-dish"
                  value={selectedEligibleKey}
                  onChange={(e) => setSelectedEligibleKey(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-lg bg-[#FAF8F3] border border-[#D4CBB8] text-sm text-[#0F281E]"
                >
                  {eligibleItems.map((item) => (
                    <option
                      key={`${item.orderId}::${item.foodId}`}
                      value={`${item.orderId}::${item.foodId}`}
                    >
                      {item.foodName} (Order {item.orderNumber})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <span className="block text-xs font-semibold text-[#2E4237] mb-1.5">
                  Star Rating
                </span>
                <StarRating rating={rating} size="lg" interactive onChange={setRating} />
              </div>

              <div>
                <label htmlFor="review-body" className="block text-xs font-semibold text-[#2E4237] mb-1.5">
                  Written Review
                </label>
                <textarea
                  id="review-body"
                  rows={4}
                  required
                  minLength={5}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="How did your meal taste?"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#FAF8F3] border border-[#D4CBB8] text-sm text-[#0F281E] focus:outline-none focus:ring-2 focus:ring-[#C6973F]"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-2.5 px-4 rounded-lg bg-[#0F281E] text-[#FAF8F3] text-sm font-semibold hover:bg-[#193F30] disabled:opacity-60"
              >
                {submitting ? 'Publishing...' : 'Publish Verified Review'}
              </button>
            </form>
          )}
        </div>

        <div className="lg:col-span-8 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 className="font-display text-2xl font-bold text-[#0F281E]">
              Latest Guest Reviews
            </h2>
            <div className="flex items-center gap-2">
              <label htmlFor="reviews-sort" className="text-xs font-medium text-[#5A6B62]">
                Sort:
              </label>
              <select
                id="reviews-sort"
                value={sort}
                onChange={(e) => setSort(e.target.value as 'newest' | 'highest' | 'lowest')}
                className="px-3 py-2 rounded-lg bg-white border border-[#D4CBB8] text-xs font-semibold text-[#0F281E]"
              >
                <option value="newest">Most Recent</option>
                <option value="highest">Highest Rating</option>
                <option value="lowest">Lowest Rating</option>
              </select>
            </div>
          </div>

          {loading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-32 rounded-xl bg-[#EFE9DC] animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="space-y-4">
              {reviews.map((review) => (
                <article
                  key={review.id}
                  className="bg-white rounded-xl border border-[#E4DDD0] p-6 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="text-sm font-bold text-[#0F281E]">{review.customerName}</p>
                      <p className="text-xs text-[#6B7971]">
                        {review.foodName} · Verified Order
                      </p>
                    </div>
                    <div className="text-right">
                      <StarRating rating={review.rating} size="sm" />
                      <p className="text-xs font-mono-tabular text-[#6B7971] mt-1">
                        {new Date(review.createdAt).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })}
                      </p>
                    </div>
                  </div>
                  <p className="text-sm text-[#2E4237] leading-relaxed">{review.comment}</p>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
