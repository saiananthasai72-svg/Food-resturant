import { ArrowRight, Minus, Plus, ShoppingBag, Tag, Trash2, X } from 'lucide-react';
import { useEffect } from 'react';
import { useCart } from '../context/CartContext';
import type { AppRoute } from '../types';
import { DishImage } from './DishImage';

interface CartDrawerProps {
  onNavigate: (route: AppRoute) => void;
}

export function CartDrawer({ onNavigate }: CartDrawerProps) {
  const {
    items,
    itemCount,
    subtotal,
    appliedCoupon,
    discountAmount,
    deliveryFee,
    total,
    freeDeliveryRemaining,
    isDrawerOpen,
    closeDrawer,
    updateQuantity,
    removeItem,
  } = useCart();

  useEffect(() => {
    if (!isDrawerOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeDrawer();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isDrawerOpen, closeDrawer]);

  if (!isDrawerOpen) return null;

  const handleCheckout = () => {
    closeDrawer();
    onNavigate('checkout');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Cart"
    >
      <div
        className="fixed inset-0 bg-[#0F281E]/55 backdrop-blur-xs transition-opacity"
        onClick={closeDrawer}
        aria-hidden="true"
      />

      <aside className="relative z-10 w-full max-w-md bg-[#FAF8F3] text-[#14281E] h-full flex flex-col border-l border-[#E4DDD0] shadow-2xl">
        <div className="px-6 py-5 border-b border-[#E4DDD0] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#C6973F]" />
            <h2 className="font-display text-xl font-bold text-[#0F281E]">
              Your Order ({itemCount})
            </h2>
          </div>
          <button
            type="button"
            onClick={closeDrawer}
            className="p-2 rounded-lg text-[#4A5A52] hover:bg-[#EFE9DC] hover:text-[#0F281E] transition-colors"
            aria-label="Close cart"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Free Delivery Progress */}
        {items.length > 0 && (
          <div className="px-6 py-3 bg-[#F4EFE6] border-b border-[#E4DDD0]">
            <p className="text-xs font-medium text-[#2E4237] mb-1.5">
              {freeDeliveryRemaining > 0
                ? `Add $${freeDeliveryRemaining.toFixed(2)} more for complimentary delivery`
                : 'Complimentary delivery unlocked on this order'}
            </p>
            <div className="w-full h-1.5 bg-[#E2D9C8] rounded-full overflow-hidden">
              <div
                className="h-full bg-[#163829] transition-all duration-300"
                style={{ width: `${Math.min(100, (subtotal / 45) * 100)}%` }}
              />
            </div>
          </div>
        )}

        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <ShoppingBag className="w-12 h-12 text-[#C6973F]/60 mb-4" />
              <h3 className="font-display text-lg font-semibold text-[#0F281E] mb-1">
                Your basket is empty
              </h3>
              <p className="text-sm text-[#5A6B62] max-w-xs mb-6">
                Explore our wood-fired pizzas, copper-pot biryanis, and artisanal desserts to begin your order.
              </p>
              <button
                type="button"
                onClick={() => {
                  closeDrawer();
                  onNavigate('menu');
                }}
                className="px-5 py-2.5 rounded-lg bg-[#0F281E] text-[#FAF8F3] text-sm font-medium hover:bg-[#193F30] transition-colors"
              >
                Browse Menu
              </button>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={item.foodId}
                className="flex gap-4 pb-4 border-b border-[#E8E1D3] last:border-b-0"
              >
                <DishImage
                  src={item.image}
                  alt={item.name}
                  className="w-20 h-20 rounded-lg object-cover shrink-0 border border-[#E4DDD0]"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-xs text-[#6B7971]">{item.categoryName}</p>
                      <h4 className="text-sm font-semibold text-[#0F281E] leading-snug">
                        {item.name}
                      </h4>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeItem(item.foodId)}
                      className="p-1 text-[#7D8A83] hover:text-red-700 transition-colors"
                      aria-label={`Remove ${item.name}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="mt-3 flex items-center justify-between">
                    <div className="inline-flex items-center border border-[#D4CBB8] rounded-lg bg-white">
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.foodId, item.quantity - 1)}
                        className="p-1.5 text-[#0F281E] hover:bg-[#F4EFE6] rounded-l-lg transition-colors"
                        aria-label={`Decrease quantity of ${item.name}`}
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="px-3 text-xs font-mono-tabular font-semibold text-[#0F281E]">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.foodId, item.quantity + 1)}
                        className="p-1.5 text-[#0F281E] hover:bg-[#F4EFE6] rounded-r-lg transition-colors"
                        aria-label={`Increase quantity of ${item.name}`}
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <span className="font-mono-tabular text-sm font-semibold text-[#0F281E]">
                      ${(item.price * item.quantity).toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {items.length > 0 && (
          <div className="p-6 border-t border-[#E4DDD0] bg-white space-y-4">
            <div className="space-y-2 text-sm">
              <div className="flex justify-between text-[#4A5A52]">
                <span>Subtotal</span>
                <span className="font-mono-tabular font-medium text-[#0F281E]">
                  ${subtotal.toFixed(2)}
                </span>
              </div>
              {appliedCoupon && discountAmount > 0 && (
                <div className="flex justify-between text-[#163829]">
                  <span className="inline-flex items-center gap-1.5 font-medium">
                    <Tag className="w-3.5 h-3.5 text-[#B58428]" />
                    Promo ({appliedCoupon.code})
                  </span>
                  <span className="font-mono-tabular font-semibold">
                    -${discountAmount.toFixed(2)}
                  </span>
                </div>
              )}
              <div className="flex justify-between text-[#4A5A52]">
                <span>Delivery Fee</span>
                <span className="font-mono-tabular font-medium text-[#0F281E]">
                  {deliveryFee === 0 ? 'Complimentary' : `$${deliveryFee.toFixed(2)}`}
                </span>
              </div>
              <div className="pt-2 border-t border-[#E8E1D3] flex justify-between text-base font-bold text-[#0F281E]">
                <span>Total</span>
                <span className="font-mono-tabular">${total.toFixed(2)}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleCheckout}
              className="w-full py-3 px-5 rounded-lg bg-[#C6973F] text-[#0F281E] font-semibold text-sm hover:bg-[#D5A74F] transition-colors inline-flex items-center justify-center gap-2"
            >
              <span>Proceed to Checkout</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
