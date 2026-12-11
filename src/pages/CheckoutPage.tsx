import {
  ArrowLeft,
  CheckCircle2,
  MapPin,
  Minus,
  Phone,
  Plus,
  ShieldCheck,
  Tag,
  Truck,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { DishImage } from '../components/DishImage';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { apiRequest } from '../services/api';
import type { AppRoute, Coupon, Order } from '../types';

interface CheckoutPageProps {
  onNavigate: (route: AppRoute) => void;
}

export function CheckoutPage({ onNavigate }: CheckoutPageProps) {
  const { isAuthenticated, user } = useAuth();
  const {
    items,
    subtotal,
    appliedCoupon,
    discountAmount,
    deliveryFee,
    total,
    updateQuantity,
    clearCart,
    applyCoupon,
    removeCoupon,
  } = useCart();
  const { showToast } = useToast();

  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [phone, setPhone] = useState(user?.phone || '');
  const [deliveryNotes, setDeliveryNotes] = useState('');
  const [fieldErrors, setFieldErrors] = useState<{ address?: string; phone?: string }>({});
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);

  const [couponInput, setCouponInput] = useState('');
  const [couponError, setCouponError] = useState('');
  const [applyingCoupon, setApplyingCoupon] = useState(false);
  const [availableCoupons, setAvailableCoupons] = useState<Coupon[]>([]);

  useEffect(() => {
    if (user?.phone && !phone) {
      setPhone(user.phone);
    }
  }, [user?.phone, phone]);

  useEffect(() => {
    apiRequest<{ coupons: Coupon[] }>('/coupons')
      .then((res) => setAvailableCoupons(res.coupons))
      .catch(() => setAvailableCoupons([]));
  }, []);

  if (confirmedOrder) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-14">
        <div className="bg-white rounded-2xl border border-[#E4DDD0] p-8 shadow-sm space-y-6">
          <div className="text-center space-y-3">
            <CheckCircle2 className="w-12 h-12 text-[#163829] mx-auto" />
            <p className="text-xs font-semibold text-[#B58428] tracking-wide">
              Order Placed · Demo Ordering Flow
            </p>
            <h1 className="font-display text-3xl font-bold text-[#0F281E]">
              Thank You, {confirmedOrder.customerName.split(' ')[0]}
            </h1>
            <p className="text-sm text-[#4A5A52]">
              Order <span className="font-mono-tabular font-semibold text-[#0F281E]">{confirmedOrder.orderNumber}</span> has been recorded for kitchen preparation. Payment is Cash on Delivery (demo order—no online payment collected).
            </p>
          </div>

          <div className="bg-[#FAF8F3] rounded-xl border border-[#E4DDD0] p-5 space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-[#5A6B62]">Status</span>
              <span className="font-semibold text-[#0F281E]">{confirmedOrder.status}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#5A6B62]">Payment Method</span>
              <span className="font-medium text-[#0F281E]">{confirmedOrder.paymentMethod}</span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-[#5A6B62] shrink-0">Delivery Address</span>
              <span className="font-medium text-[#0F281E] text-right">
                {confirmedOrder.deliveryAddress}
              </span>
            </div>
          </div>

          <div className="space-y-3">
            <h2 className="text-sm font-semibold text-[#0F281E]">Order Summary</h2>
            <div className="divide-y divide-[#EFE9DC] border-y border-[#EFE9DC]">
              {confirmedOrder.items.map((item) => (
                <div key={item.foodId} className="py-3 flex items-center justify-between text-sm">
                  <span className="text-[#2E4237]">
                    {item.quantity} × {item.name}
                  </span>
                  <span className="font-mono-tabular font-medium text-[#0F281E]">
                    ${(item.price * item.quantity).toFixed(2)}
                  </span>
                </div>
              ))}
            </div>
            <div className="space-y-1.5 text-sm pt-1">
              <div className="flex justify-between text-[#4A5A52]">
                <span>Subtotal</span>
                <span className="font-mono-tabular">${confirmedOrder.subtotal.toFixed(2)}</span>
              </div>
              {confirmedOrder.couponCode && (confirmedOrder.discountAmount ?? 0) > 0 && (
                <div className="flex justify-between text-[#163829]">
                  <span>Coupon ({confirmedOrder.couponCode})</span>
                  <span className="font-mono-tabular">
                    -${(confirmedOrder.discountAmount ?? 0).toFixed(2)}
                  </span>
                </div>
              )}
              <div className="flex justify-between text-[#4A5A52]">
                <span>Delivery Fee</span>
                <span className="font-mono-tabular">
                  {confirmedOrder.deliveryFee === 0
                    ? 'Complimentary'
                    : `$${confirmedOrder.deliveryFee.toFixed(2)}`}
                </span>
              </div>
              <div className="flex justify-between text-base font-bold text-[#0F281E] pt-2 border-t border-[#EFE9DC]">
                <span>Total Due on Delivery</span>
                <span className="font-mono-tabular">${confirmedOrder.total.toFixed(2)}</span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            <button
              type="button"
              onClick={() => onNavigate('account')}
              className="flex-1 py-3 px-5 rounded-lg bg-[#0F281E] text-[#FAF8F3] text-sm font-semibold hover:bg-[#193F30] transition-colors"
            >
              Track Order Status
            </button>
            <button
              type="button"
              onClick={() => onNavigate('menu')}
              className="flex-1 py-3 px-5 rounded-lg border border-[#D4CBB8] text-[#0F281E] text-sm font-semibold hover:bg-[#F4EFE6] transition-colors"
            >
              Back to Menu
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="font-display text-3xl font-bold text-[#0F281E]">
          Your Basket is Empty
        </h1>
        <p className="text-sm text-[#5A6B62]">
          Add dishes from our menu before proceeding to checkout.
        </p>
        <button
          type="button"
          onClick={() => onNavigate('menu')}
          className="px-6 py-3 rounded-lg bg-[#0F281E] text-[#FAF8F3] text-sm font-semibold hover:bg-[#193F30] transition-colors"
        >
          Explore Menu
        </button>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16">
        <div className="bg-white rounded-2xl border border-[#E4DDD0] p-8 text-center space-y-5 shadow-sm">
          <ShieldCheck className="w-10 h-10 text-[#C6973F] mx-auto" />
          <h1 className="font-display text-2xl font-bold text-[#0F281E]">
            Sign In to Complete Your Order
          </h1>
          <p className="text-sm text-[#4A5A52]">
            Your {items.length} selected dish{items.length > 1 ? 'es' : ''} will stay safely in your basket while you sign in or create an account.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <button
              type="button"
              onClick={() => onNavigate('login')}
              className="flex-1 py-3 px-5 rounded-lg bg-[#0F281E] text-[#FAF8F3] text-sm font-semibold hover:bg-[#193F30] transition-colors"
            >
              Customer Login
            </button>
            <button
              type="button"
              onClick={() => onNavigate('signup')}
              className="flex-1 py-3 px-5 rounded-lg bg-[#C6973F] text-[#0F281E] text-sm font-semibold hover:bg-[#D5A74F] transition-colors"
            >
              Create Account
            </button>
          </div>
        </div>
      </div>
    );
  }

  const handleApplyCoupon = async (codeOverride?: string) => {
    const code = (codeOverride ?? couponInput).trim();
    setCouponError('');
    if (!code) {
      setCouponError('Please enter a coupon code.');
      return;
    }
    setApplyingCoupon(true);
    try {
      await applyCoupon(code);
      setCouponInput('');
    } catch (err) {
      setCouponError(err instanceof Error ? err.message : 'Invalid coupon code.');
    } finally {
      setApplyingCoupon(false);
    }
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const nextFieldErrors: { address?: string; phone?: string } = {};
    if (deliveryAddress.trim().length < 8) {
      nextFieldErrors.address = 'Please enter a complete street address, apartment/suite, and city (at least 8 characters).';
    }
    const cleanPhone = (phone.trim() || user?.phone || '').trim();
    if (!/^[+\d\s().-]{7,20}$/.test(cleanPhone)) {
      nextFieldErrors.phone = 'Please enter a valid contact phone number (7–20 characters).';
    }

    if (Object.keys(nextFieldErrors).length > 0) {
      setFieldErrors(nextFieldErrors);
      setError('Please check the highlighted delivery fields below.');
      return;
    }
    setFieldErrors({});

    setSubmitting(true);
    try {
      const res = await apiRequest<{ order: Order }>('/orders', {
        method: 'POST',
        body: JSON.stringify({
          deliveryAddress: deliveryAddress.trim(),
          phone: cleanPhone,
          deliveryNotes: deliveryNotes.trim(),
          couponCode: appliedCoupon?.code,
          items: items.map((i) => ({ foodId: i.foodId, quantity: i.quantity })),
        }),
      });
      await clearCart();
      setConfirmedOrder(res.order);
      showToast(`Order ${res.order.orderNumber} placed successfully`, { type: 'success' });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Could not place order.';
      setError(msg);
      showToast(msg, { type: 'error' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <button
        type="button"
        onClick={() => onNavigate('menu')}
        className="inline-flex items-center gap-2 text-sm font-medium text-[#4A5A52] hover:text-[#0F281E] transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Continue Browsing Menu</span>
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Delivery Form */}
        <form
          onSubmit={handlePlaceOrder}
          noValidate
          className="lg:col-span-7 bg-white rounded-2xl border border-[#E4DDD0] p-6 sm:p-8 space-y-6"
        >
          <div className="border-b border-[#EFE9DC] pb-4">
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0F281E]">
              Delivery Details
            </h1>
            <p className="text-sm text-[#5A6B62] mt-1">
              Ordering as <span className="font-semibold text-[#0F281E]">{user?.fullName}</span> ({user?.email})
            </p>
          </div>

          {error && (
            <div role="alert" className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-sm text-red-800">
              {error}
            </div>
          )}

          <div className="space-y-4">
            <div>
              <label htmlFor="checkout-address" className="block text-xs font-semibold text-[#2E4237] mb-1.5">
                Delivery Address *
              </label>
              <div className="relative">
                <MapPin className="w-4 h-4 text-[#6B7971] absolute left-3.5 top-3" />
                <textarea
                  id="checkout-address"
                  rows={2}
                  required
                  aria-invalid={Boolean(fieldErrors.address)}
                  aria-describedby={fieldErrors.address ? 'checkout-address-error' : undefined}
                  value={deliveryAddress}
                  onChange={(e) => {
                    setDeliveryAddress(e.target.value);
                    if (fieldErrors.address) setFieldErrors((p) => ({ ...p, address: undefined }));
                  }}
                  placeholder="Street address, apartment/suite, neighborhood, city"
                  className={`w-full pl-10 pr-4 py-2.5 rounded-lg bg-[#FAF8F3] border text-sm text-[#0F281E] focus:outline-none focus:ring-2 focus:ring-[#C6973F] ${
                    fieldErrors.address ? 'border-red-400' : 'border-[#D4CBB8]'
                  }`}
                />
              </div>
              {fieldErrors.address && (
                <p id="checkout-address-error" className="mt-1 text-xs text-red-700">
                  {fieldErrors.address}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="checkout-phone" className="block text-xs font-semibold text-[#2E4237] mb-1.5">
                Contact Phone Number *
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 text-[#6B7971] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="checkout-phone"
                  type="tel"
                  required
                  aria-invalid={Boolean(fieldErrors.phone)}
                  aria-describedby={fieldErrors.phone ? 'checkout-phone-error' : undefined}
                  value={phone}
                  onChange={(e) => {
                    setPhone(e.target.value);
                    if (fieldErrors.phone) setFieldErrors((p) => ({ ...p, phone: undefined }));
                  }}
                  placeholder="+1 (415) 555-0199"
                  className={`w-full pl-10 pr-4 py-2.5 rounded-lg bg-[#FAF8F3] border text-sm text-[#0F281E] focus:outline-none focus:ring-2 focus:ring-[#C6973F] ${
                    fieldErrors.phone ? 'border-red-400' : 'border-[#D4CBB8]'
                  }`}
                />
              </div>
              {fieldErrors.phone && (
                <p id="checkout-phone-error" className="mt-1 text-xs text-red-700">
                  {fieldErrors.phone}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="checkout-notes" className="block text-xs font-semibold text-[#2E4237] mb-1.5">
                Kitchen or Courier Notes (Optional)
              </label>
              <input
                id="checkout-notes"
                type="text"
                value={deliveryNotes}
                onChange={(e) => setDeliveryNotes(e.target.value)}
                placeholder="Gate code, spice preference, extra napkins..."
                className="w-full px-4 py-2.5 rounded-lg bg-[#FAF8F3] border border-[#D4CBB8] text-sm text-[#0F281E] focus:outline-none focus:ring-2 focus:ring-[#C6973F]"
              />
            </div>

            <div className="p-4 rounded-xl bg-[#F4EFE6] border border-[#E4DDD0] flex items-start gap-3">
              <Truck className="w-5 h-5 text-[#163829] shrink-0 mt-0.5" />
              <div className="text-sm">
                <p className="font-semibold text-[#0F281E]">Payment: Cash on Delivery (Demo Order)</p>
                <p className="text-xs text-[#4A5A52] mt-0.5">
                  No card or banking details are collected on FoodieHub. Pay in cash upon delivery in this demo restaurant flow.
                </p>
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3.5 px-6 rounded-lg bg-[#C6973F] text-[#0F281E] font-semibold text-sm hover:bg-[#D5A74F] disabled:opacity-60 transition-colors"
          >
            {submitting ? 'Placing Order...' : `Place Cash on Delivery Order · $${total.toFixed(2)}`}
          </button>
        </form>

        {/* Order Review Summary & Coupon Codes */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-[#E4DDD0] p-6 space-y-5">
          <h2 className="font-display text-xl font-bold text-[#0F281E]">
            Your Order ({items.reduce((s, i) => s + i.quantity, 0)} items)
          </h2>

          <div className="divide-y divide-[#EFE9DC]">
            {items.map((item) => (
              <div key={item.foodId} className="py-3.5 flex items-center gap-3">
                <DishImage
                  src={item.image}
                  alt={item.name}
                  className="w-14 h-14 rounded-lg object-cover shrink-0 border border-[#E4DDD0]"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-[#0F281E] truncate">{item.name}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.foodId, item.quantity - 1)}
                      className="p-1 rounded border border-[#D4CBB8] text-[#0F281E] hover:bg-[#F4EFE6]"
                      aria-label={`Decrease ${item.name}`}
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="font-mono-tabular text-xs font-semibold">{item.quantity}</span>
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.foodId, item.quantity + 1)}
                      className="p-1 rounded border border-[#D4CBB8] text-[#0F281E] hover:bg-[#F4EFE6]"
                      aria-label={`Increase ${item.name}`}
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>
                </div>
                <span className="font-mono-tabular text-sm font-semibold text-[#0F281E]">
                  ${(item.price * item.quantity).toFixed(2)}
                </span>
              </div>
            ))}
          </div>

          {/* Coupon Code Box */}
          <div className="pt-4 border-t border-[#E4DDD0] space-y-3">
            <label htmlFor="checkout-coupon" className="flex items-center gap-1.5 text-xs font-semibold text-[#2E4237]">
              <Tag className="w-3.5 h-3.5 text-[#B58428]" />
              <span>Demo Promo Coupon</span>
            </label>

            {appliedCoupon ? (
              <div className="p-3 rounded-lg bg-[#E9F2EC] border border-[#C8DEC9] flex items-center justify-between gap-2 text-xs">
                <div>
                  <p className="font-mono-tabular font-bold text-[#163829]">
                    {appliedCoupon.code} applied
                  </p>
                  <p className="text-[#2E4237]">{appliedCoupon.description}</p>
                </div>
                <button
                  type="button"
                  onClick={removeCoupon}
                  className="p-1.5 rounded text-[#163829] hover:bg-white/70"
                  aria-label="Remove coupon"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <>
                <div className="flex gap-2">
                  <input
                    id="checkout-coupon"
                    type="text"
                    value={couponInput}
                    onChange={(e) => {
                      setCouponInput(e.target.value.toUpperCase());
                      if (couponError) setCouponError('');
                    }}
                    placeholder="Enter code (e.g. WELCOME10)"
                    className="flex-1 px-3 py-2 rounded-lg bg-[#FAF8F3] border border-[#D4CBB8] font-mono-tabular text-xs text-[#0F281E] uppercase focus:outline-none focus:ring-2 focus:ring-[#C6973F]"
                  />
                  <button
                    type="button"
                    disabled={applyingCoupon}
                    onClick={() => handleApplyCoupon()}
                    className="px-4 py-2 rounded-lg bg-[#0F281E] text-[#FAF8F3] text-xs font-semibold hover:bg-[#193F30] disabled:opacity-60 whitespace-nowrap shrink-0"
                  >
                    {applyingCoupon ? 'Checking...' : 'Apply'}
                  </button>
                </div>
                {couponError && (
                  <p role="alert" className="text-xs text-red-700">
                    {couponError}
                  </p>
                )}
                {availableCoupons.length > 0 && (
                  <div className="space-y-1.5">
                    <p className="text-[11px] text-[#6B7971]">Available demo promo codes:</p>
                    <div className="flex flex-wrap gap-1.5">
                      {availableCoupons.map((c) => (
                        <button
                          key={c.code}
                          type="button"
                          onClick={() => handleApplyCoupon(c.code)}
                          disabled={subtotal < c.minOrder || applyingCoupon}
                          title={c.description}
                          className="px-2.5 py-1 rounded border border-[#D4CBB8] bg-[#FAF8F3] font-mono-tabular text-[11px] font-semibold text-[#0F281E] hover:bg-[#EFE9DC] disabled:opacity-45 disabled:cursor-not-allowed transition-colors"
                        >
                          {c.code} (${c.minOrder}+)
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}
          </div>

          <div className="pt-4 border-t border-[#E4DDD0] space-y-2 text-sm">
            <div className="flex justify-between text-[#4A5A52]">
              <span>Subtotal</span>
              <span className="font-mono-tabular font-medium text-[#0F281E]">${subtotal.toFixed(2)}</span>
            </div>
            {appliedCoupon && discountAmount > 0 && (
              <div className="flex justify-between text-[#163829]">
                <span>Coupon Discount ({appliedCoupon.code})</span>
                <span className="font-mono-tabular font-semibold">-${discountAmount.toFixed(2)}</span>
              </div>
            )}
            <div className="flex justify-between text-[#4A5A52]">
              <span>Delivery Fee</span>
              <span className="font-mono-tabular font-medium text-[#0F281E]">
                {deliveryFee === 0 ? 'Complimentary' : `$${deliveryFee.toFixed(2)}`}
              </span>
            </div>
            <div className="pt-2 border-t border-[#EFE9DC] flex justify-between text-base font-bold text-[#0F281E]">
              <span>Total</span>
              <span className="font-mono-tabular">${total.toFixed(2)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
