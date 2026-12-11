import { Check, LogOut, Package, Star, User as UserIcon } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { DishImage } from '../components/DishImage';
import { StarRating } from '../components/StarRating';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../services/api';
import type { AppRoute, Order, OrderStatus } from '../types';

interface AccountPageProps {
  onNavigate: (route: AppRoute) => void;
}

const PROGRESS_STEPS: OrderStatus[] = [
  'Pending',
  'Confirmed',
  'Preparing',
  'Out for Delivery',
  'Delivered',
];

export function AccountPage({ onNavigate }: AccountPageProps) {
  const { user, isAuthenticated, updateProfile, logout } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(true);

  const [fullName, setFullName] = useState(user?.fullName || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [profileMsg, setProfileMsg] = useState('');

  // Inline review modal state for a purchased item
  const [reviewTarget, setReviewTarget] = useState<{
    orderId: string;
    orderNumber: string;
    foodId: string;
    foodName: string;
  } | null>(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [reviewError, setReviewError] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  const fetchOrders = useCallback(async () => {
    if (!isAuthenticated) return;
    setLoadingOrders(true);
    try {
      const data = await apiRequest<{ orders: Order[] }>('/orders/my');
      setOrders(data.orders);
    } catch {
      setOrders([]);
    } finally {
      setLoadingOrders(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (user) {
      setFullName(user.fullName);
      setPhone(user.phone);
    }
    fetchOrders();
  }, [user, fetchOrders]);

  if (!isAuthenticated || !user) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="font-display text-3xl font-bold text-[#0F281E]">
          Customer Account
        </h1>
        <p className="text-sm text-[#5A6B62]">
          Please sign in to view your profile, track orders, and submit reviews.
        </p>
        <div className="flex justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => onNavigate('login')}
            className="px-6 py-2.5 rounded-lg bg-[#0F281E] text-[#FAF8F3] text-sm font-semibold"
          >
            Login
          </button>
          <button
            type="button"
            onClick={() => onNavigate('signup')}
            className="px-6 py-2.5 rounded-lg bg-[#C6973F] text-[#0F281E] text-sm font-semibold"
          >
            Signup
          </button>
        </div>
      </div>
    );
  }

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileMsg('');
    try {
      await updateProfile(fullName, phone);
      setProfileMsg('Profile updated.');
    } catch (err) {
      setProfileMsg(err instanceof Error ? err.message : 'Update failed.');
    }
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewTarget) return;
    setReviewError('');
    setSubmittingReview(true);
    try {
      await apiRequest('/reviews', {
        method: 'POST',
        body: JSON.stringify({
          orderId: reviewTarget.orderId,
          foodId: reviewTarget.foodId,
          rating,
          comment,
        }),
      });
      setReviewTarget(null);
      setComment('');
      setRating(5);
      await fetchOrders();
    } catch (err) {
      setReviewError(err instanceof Error ? err.message : 'Could not submit review.');
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E4DDD0] pb-6">
        <div>
          <p className="text-xs font-semibold text-[#B58428] tracking-wide">
            Customer Portal
          </p>
          <h1 className="font-display text-3xl font-bold text-[#0F281E]">
            Welcome, {user.fullName}
          </h1>
        </div>
        <button
          type="button"
          onClick={() => {
            logout();
            onNavigate('home');
          }}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[#D4CBB8] text-sm font-medium text-[#0F281E] hover:bg-[#F4EFE6] transition-colors self-start"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign Out</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Profile Card */}
        <form
          onSubmit={handleProfileSave}
          className="lg:col-span-4 bg-white rounded-2xl border border-[#E4DDD0] p-6 space-y-4"
        >
          <div className="flex items-center gap-2.5 pb-3 border-b border-[#EFE9DC]">
            <UserIcon className="w-5 h-5 text-[#C6973F]" />
            <h2 className="font-display text-xl font-bold text-[#0F281E]">Profile Details</h2>
          </div>

          <div>
            <label htmlFor="profile-name" className="block text-xs font-semibold text-[#2E4237] mb-1">
              Full Name
            </label>
            <input
              id="profile-name"
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
              className="w-full px-3.5 py-2 rounded-lg bg-[#FAF8F3] border border-[#D4CBB8] text-sm text-[#0F281E]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#2E4237] mb-1">
              Email Address
            </label>
            <input
              type="email"
              value={user.email}
              disabled
              className="w-full px-3.5 py-2 rounded-lg bg-[#F4EFE6] border border-[#E4DDD0] text-sm text-[#6B7971]"
            />
          </div>

          <div>
            <label htmlFor="profile-phone" className="block text-xs font-semibold text-[#2E4237] mb-1">
              Phone Number
            </label>
            <input
              id="profile-phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              required
              className="w-full px-3.5 py-2 rounded-lg bg-[#FAF8F3] border border-[#D4CBB8] text-sm text-[#0F281E]"
            />
          </div>

          {profileMsg && (
            <p className="text-xs font-medium text-[#163829]">{profileMsg}</p>
          )}

          <button
            type="submit"
            className="w-full py-2.5 px-4 rounded-lg bg-[#0F281E] text-[#FAF8F3] text-sm font-semibold hover:bg-[#193F30] transition-colors"
          >
            Save Changes
          </button>
        </form>

        {/* Order History & Tracking */}
        <div className="lg:col-span-8 space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <Package className="w-5 h-5 text-[#C6973F]" />
              <h2 className="font-display text-2xl font-bold text-[#0F281E]">
                Order History & Live Tracking
              </h2>
            </div>
            <button
              type="button"
              onClick={fetchOrders}
              className="text-xs font-semibold text-[#0F281E] hover:text-[#B58428]"
            >
              Refresh Status
            </button>
          </div>

          {loadingOrders ? (
            <div className="space-y-4">
              {[1, 2].map((i) => (
                <div key={i} className="h-44 rounded-2xl bg-[#EFE9DC] animate-pulse" />
              ))}
            </div>
          ) : orders.length === 0 ? (
            <div className="bg-white rounded-2xl border border-[#E4DDD0] p-10 text-center space-y-3">
              <h3 className="font-display text-xl font-bold text-[#0F281E]">No orders yet</h3>
              <p className="text-sm text-[#5A6B62]">
                Place your first order from our menu to track kitchen preparation and delivery here.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('menu')}
                className="px-5 py-2.5 rounded-lg bg-[#0F281E] text-[#FAF8F3] text-sm font-semibold"
              >
                Explore Menu
              </button>
            </div>
          ) : (
            <div className="space-y-5">
              {orders.map((order) => {
                const currentIdx = PROGRESS_STEPS.indexOf(order.status);
                const isCancelled = order.status === 'Cancelled';

                return (
                  <article
                    key={order.id}
                    className="bg-white rounded-2xl border border-[#E4DDD0] p-6 space-y-5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#EFE9DC]">
                      <div>
                        <p className="font-mono-tabular text-sm font-bold text-[#0F281E]">
                          Order {order.orderNumber}
                        </p>
                        <p className="text-xs text-[#6B7971]">
                          {new Date(order.createdAt).toLocaleString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric',
                            hour: 'numeric',
                            minute: '2-digit',
                          })}{' '}
                          · {order.paymentMethod}
                        </p>
                      </div>

                      <div className="text-right">
                        <span
                          className={`inline-block text-xs font-semibold px-3 py-1 rounded ${
                            isCancelled
                              ? 'bg-red-50 text-red-800 border border-red-200'
                              : order.status === 'Delivered'
                                ? 'bg-[#E9F2EC] text-[#163829] border border-[#C8DEC9]'
                                : 'bg-[#F8F0DF] text-[#7B5814] border border-[#E6D1A3]'
                          }`}
                        >
                          {order.status}
                        </span>
                        <p className="font-mono-tabular text-base font-bold text-[#0F281E] mt-1">
                          ${order.total.toFixed(2)}
                        </p>
                      </div>
                    </div>

                    {/* Visual Status Stepper */}
                    {!isCancelled && (
                      <div className="grid grid-cols-5 gap-2 text-center">
                        {PROGRESS_STEPS.map((step, idx) => {
                          const completed = idx <= currentIdx;
                          return (
                            <div key={step} className="space-y-1.5">
                              <div className="flex items-center">
                                <div
                                  className={`w-full h-1.5 rounded-full ${
                                    completed ? 'bg-[#163829]' : 'bg-[#E4DDD0]'
                                  }`}
                                />
                              </div>
                              <p
                                className={`text-[11px] font-medium leading-tight ${
                                  completed ? 'text-[#0F281E] font-semibold' : 'text-[#8E9992]'
                                }`}
                              >
                                {step}
                              </p>
                            </div>
                          );
                        })}
                      </div>
                    )}

                    <p className="text-xs text-[#5A6B62]">
                      Delivering to: <span className="text-[#0F281E] font-medium">{order.deliveryAddress}</span>
                    </p>

                    {/* Order Items + Verified Review Action */}
                    <div className="divide-y divide-[#EFE9DC] border-t border-[#EFE9DC]">
                      {order.items.map((item) => (
                        <div
                          key={item.foodId}
                          className="py-3 flex flex-wrap items-center justify-between gap-3"
                        >
                          <div className="flex items-center gap-3">
                            <DishImage
                              src={item.image}
                              alt={item.name}
                              className="w-11 h-11 rounded-lg object-cover border border-[#E4DDD0]"
                            />
                            <div>
                              <p className="text-sm font-medium text-[#0F281E]">
                                {item.quantity} × {item.name}
                              </p>
                              <p className="text-xs font-mono-tabular text-[#6B7971]">
                                ${(item.price * item.quantity).toFixed(2)}
                              </p>
                            </div>
                          </div>

                          {!isCancelled && (
                            item.reviewed ? (
                              <span className="inline-flex items-center gap-1 text-xs font-medium text-[#163829]">
                                <Check className="w-3.5 h-3.5" />
                                Reviewed
                              </span>
                            ) : (
                              <button
                                type="button"
                                onClick={() => {
                                  setReviewTarget({
                                    orderId: order.id,
                                    orderNumber: order.orderNumber,
                                    foodId: item.foodId,
                                    foodName: item.name,
                                  });
                                  setRating(5);
                                  setComment('');
                                  setReviewError('');
                                }}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#C6973F] text-xs font-semibold text-[#0F281E] hover:bg-[#FAF3E3] transition-colors"
                              >
                                <Star className="w-3.5 h-3.5 text-[#C6973F]" />
                                <span>Rate & Review</span>
                              </button>
                            )
                          )}
                        </div>
                      ))}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Inline Review Submission Modal */}
      {reviewTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-[#0F281E]/60 backdrop-blur-xs"
            onClick={() => setReviewTarget(null)}
            aria-hidden="true"
          />
          <form
            onSubmit={handleSubmitReview}
            className="relative z-10 w-full max-w-md bg-[#FAF8F3] rounded-2xl border border-[#E4DDD0] p-6 shadow-2xl space-y-4"
          >
            <div>
              <p className="text-xs font-semibold text-[#B58428]">
                Order {reviewTarget.orderNumber}
              </p>
              <h3 className="font-display text-xl font-bold text-[#0F281E]">
                Review {reviewTarget.foodName}
              </h3>
            </div>

            {reviewError && (
              <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800">
                {reviewError}
              </div>
            )}

            <div>
              <span className="block text-xs font-semibold text-[#2E4237] mb-1.5">
                Your Rating
              </span>
              <StarRating rating={rating} size="lg" interactive onChange={setRating} />
            </div>

            <div>
              <label htmlFor="account-review-comment" className="block text-xs font-semibold text-[#2E4237] mb-1.5">
                Tasting Notes
              </label>
              <textarea
                id="account-review-comment"
                rows={4}
                required
                minLength={5}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Share flavor, presentation, and delivery experience..."
                className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-[#D4CBB8] text-sm text-[#0F281E] focus:outline-none focus:ring-2 focus:ring-[#C6973F]"
              />
            </div>

            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setReviewTarget(null)}
                className="px-4 py-2 rounded-lg border border-[#D4CBB8] text-sm font-medium text-[#0F281E]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submittingReview}
                className="px-5 py-2 rounded-lg bg-[#0F281E] text-[#FAF8F3] text-sm font-semibold hover:bg-[#193F30] disabled:opacity-60"
              >
                {submittingReview ? 'Submitting...' : 'Submit Review'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
