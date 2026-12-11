import { ArrowRight, Clock, MapPin, Phone, Star, UtensilsCrossed } from 'lucide-react';
import { motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { DishImage } from '../components/DishImage';
import { FoodCard } from '../components/FoodCard';
import { StarRating } from '../components/StarRating';
import { useCart } from '../context/CartContext';
import { apiRequest } from '../services/api';
import type { AppRoute, FoodItem, Review } from '../types';

interface HomePageProps {
  onNavigate: (route: AppRoute) => void;
  onViewReviews: (food: FoodItem) => void;
}

const HERO_IMAGE = '/src/assets/images/hero_foodiehub_dining_1796997685075.jpg';
const INTERIOR_IMAGE = '/src/assets/images/restaurant_interior_chefs_1796997686477.jpg';

export function HomePage({ onNavigate, onViewReviews }: HomePageProps) {
  const { addItem } = useCart();
  const [foods, setFoods] = useState<FoodItem[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [overallAvg, setOverallAvg] = useState<number>(4.9);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      apiRequest<{ foods: FoodItem[] }>('/foods?sort=popular'),
      apiRequest<{ reviews: Review[]; overallAverage: number }>('/reviews?sort=newest'),
    ])
      .then(([foodsRes, reviewsRes]) => {
        if (cancelled) return;
        setFoods(foodsRes.foods);
        setReviews(reviewsRes.reviews.slice(0, 3));
        if (reviewsRes.overallAverage > 0) {
          setOverallAvg(reviewsRes.overallAverage);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const popularDishes = foods.filter((f) => f.isPopular).slice(0, 3);
  const specialOffers = foods.filter((f) => f.isSpecialOffer).slice(0, 3);

  return (
    <div>
      {/* Hero Section */}
      <section className="relative bg-[#0F281E] text-[#FAF8F3] overflow-hidden">
        <div className="absolute inset-0">
          <DishImage
            src={HERO_IMAGE}
            alt="FoodieHub candlelit forest green marble table spread"
            className="w-full h-full object-cover opacity-55"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0F281E]/95 via-[#0F281E]/80 to-[#0F281E]/35" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-28">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="max-w-2xl space-y-6"
          >
            <p className="text-sm font-medium text-[#C6973F] tracking-wide">
              Union Square · San Francisco · Wood-Fired & Heritage Kitchen
            </p>

            <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.5rem] font-bold leading-[1.1] text-[#FAF8F3] [text-wrap:balance]">
              Taste the Happiness, One Bite at a Time
            </h1>

            <p className="text-base sm:text-lg text-[#D7E0DA] leading-relaxed max-w-xl">
              From blistered 72-hour sourdough pizzas and hand-seared Wagyu brioche to slow-steamed copper-pot saffron biryani—crafted fresh to order and delivered warm to your table.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                type="button"
                onClick={() => onNavigate('menu')}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-lg bg-[#C6973F] text-[#0F281E] font-semibold text-sm hover:bg-[#D5A74F] transition-colors whitespace-nowrap shrink-0"
              >
                <span>Explore Menu</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => onNavigate('about')}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-lg border border-[#FAF8F3]/35 text-[#FAF8F3] font-medium text-sm hover:bg-[#FAF8F3]/10 transition-colors whitespace-nowrap shrink-0"
              >
                <span>Our Culinary Story</span>
              </button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 4-Column Highlight Strip */}
      <section className="bg-[#F4EFE6] border-b border-[#E4DDD0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-7">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 text-sm">
            <div className="space-y-1">
              <p className="font-semibold text-[#0F281E]">Artisanal Wood-Fired Pies</p>
              <p className="text-[#5A6B62]">72-hour fermented sourdough baked at 850°F</p>
            </div>
            <div className="space-y-1">
              <p className="font-semibold text-[#0F281E]">Copper-Pot Dum Biryani</p>
              <p className="text-[#5A6B62]">Kashmiri saffron & whole roasted spices</p>
            </div>
            <div className="space-y-1">
              <p className="font-semibold text-[#0F281E]">Complimentary Delivery</p>
              <p className="text-[#5A6B62]">Free courier delivery on orders $45+</p>
            </div>
            <div className="space-y-1">
              <p className="font-semibold text-[#0F281E]">
                Guest Rating <span className="font-mono-tabular text-[#B58428]">{overallAvg.toFixed(1)} / 5.0</span>
              </p>
              <p className="text-[#5A6B62]">Verified reviews from real FoodieHub orders</p>
            </div>
          </div>
        </div>
      </section>

      {/* Popular Food Items */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-semibold text-[#B58428] tracking-wide mb-1">
              Kitchen Signatures
            </p>
            <h2 className="font-display text-3xl font-bold text-[#0F281E]">
              Most Popular Dishes
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('menu')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F281E] hover:text-[#B58428] transition-colors whitespace-nowrap shrink-0"
          >
            <span>View Full Menu</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-96 rounded-xl bg-[#EFE9DC] animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {popularDishes.map((food) => (
              <FoodCard
                key={food.id}
                food={food}
                onAddToCart={(item) => addItem(item)}
                onViewReviews={onViewReviews}
              />
            ))}
          </div>
        )}
      </section>

      {/* Special Offers Band */}
      <section className="bg-[#F4EFE6] border-y border-[#E4DDD0] py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-semibold text-[#B58428] tracking-wide mb-1">
                Seasonal Privileges
              </p>
              <h2 className="font-display text-3xl font-bold text-[#0F281E]">
                Chef’s Special Offers
              </h2>
            </div>
            <p className="text-sm text-[#4A5A52]">
              Hand-picked favorites with limited-time kitchen savings applied automatically at checkout.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {specialOffers.map((food) => (
              <FoodCard
                key={food.id}
                food={food}
                onAddToCart={(item) => addItem(item)}
                onViewReviews={onViewReviews}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Customer Reviews & Restaurant Information Split */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-16">
        <div>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-xs font-semibold text-[#B58428] tracking-wide mb-1">
                Guest Voices
              </p>
              <h2 className="font-display text-3xl font-bold text-[#0F281E]">
                Verified Customer Reviews
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('reviews')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F281E] hover:text-[#B58428] transition-colors whitespace-nowrap shrink-0"
            >
              <span>Read All Reviews</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {reviews.map((review) => (
              <article
                key={review.id}
                className="bg-white rounded-xl border border-[#E4DDD0] p-6 flex flex-col justify-between space-y-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <StarRating rating={review.rating} size="sm" />
                    <span className="text-xs text-[#6B7971] font-mono-tabular">
                      {new Date(review.createdAt).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                      })}
                    </span>
                  </div>
                  <p className="text-sm text-[#2E4237] leading-relaxed">
                    “{review.comment}”
                  </p>
                </div>

                <div className="pt-3 border-t border-[#EFE9DC]">
                  <p className="text-sm font-semibold text-[#0F281E]">{review.customerName}</p>
                  <p className="text-xs text-[#6B7971]">{review.foodName}</p>
                </div>
              </article>
            ))}
          </div>
        </div>

        {/* Restaurant Scenery & Info */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch bg-[#0F281E] text-[#FAF8F3] rounded-2xl overflow-hidden">
          <div className="lg:col-span-7 min-h-[280px]">
            <DishImage
              src={INTERIOR_IMAGE}
              alt="FoodieHub forest green velvet dining room and open kitchen"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="lg:col-span-5 p-8 lg:p-10 flex flex-col justify-center space-y-6">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#C6973F]">
                <UtensilsCrossed className="w-4 h-4" />
                <span>Dine In or Order Direct</span>
              </div>
              <h2 className="font-display text-3xl font-bold text-[#FAF8F3]">
                Crafted Warmth in Every Dish
              </h2>
              <p className="text-sm text-[#C7D1CB] leading-relaxed">
                Whether seated in our velvet banquettes or enjoying Cash on Delivery at home, every dish leaves our open kitchen plated with seasonal precision.
              </p>
            </div>

            <div className="space-y-3 text-sm text-[#D7E0DA]">
              <p className="flex items-center gap-3">
                <MapPin className="w-4 h-4 text-[#C6973F] shrink-0" />
                <span>480 Maiden Lane, San Francisco, CA 94108</span>
              </p>
              <p className="flex items-center gap-3">
                <Clock className="w-4 h-4 text-[#C6973F] shrink-0" />
                <span>Tuesday – Sunday, 11:30 AM – 10:30 PM</span>
              </p>
              <p className="flex items-center gap-3">
                <Phone className="w-4 h-4 text-[#C6973F] shrink-0" />
                <span className="font-mono-tabular">+1 (415) 555-0190</span>
              </p>
              <p className="flex items-center gap-3">
                <Star className="w-4 h-4 text-[#C6973F] shrink-0" />
                <span>Cash on Delivery · Free over $45</span>
              </p>
            </div>

            <div className="pt-2">
              <button
                type="button"
                onClick={() => onNavigate('contact')}
                className="px-5 py-2.5 rounded-lg bg-[#C6973F] text-[#0F281E] text-sm font-semibold hover:bg-[#D5A74F] transition-colors"
              >
                Reserve or Contact Us
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
