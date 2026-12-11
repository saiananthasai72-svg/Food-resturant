import { Heart, Search, SlidersHorizontal, X } from 'lucide-react';
import { motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { FoodCard } from '../components/FoodCard';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { apiRequest } from '../services/api';
import type { Category, FoodItem } from '../types';

interface MenuPageProps {
  onViewDetails: (food: FoodItem) => void;
  initialWishlistOnly?: boolean;
}

export function MenuPage({ onViewDetails, initialWishlistOnly = false }: MenuPageProps) {
  const { addItem } = useCart();
  const { wishlistIds, wishlistCount, isDemoWishlist } = useWishlist();
  const [categories, setCategories] = useState<Category[]>([]);
  const [foods, setFoods] = useState<FoodItem[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [search, setSearch] = useState<string>('');
  const [sort, setSort] = useState<string>('popular');
  const [wishlistOnly, setWishlistOnly] = useState<boolean>(initialWishlistOnly);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>('');

  useEffect(() => {
    setWishlistOnly(initialWishlistOnly);
  }, [initialWishlistOnly]);

  useEffect(() => {
    apiRequest<{ categories: Category[] }>('/categories')
      .then((res) => setCategories(res.categories))
      .catch(() => setCategories([]));
  }, []);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError('');
    const params = new URLSearchParams();
    if (selectedCategory !== 'all') params.set('category', selectedCategory);
    if (search.trim()) params.set('search', search.trim());
    params.set('sort', sort);

    apiRequest<{ foods: FoodItem[] }>(`/foods?${params.toString()}`)
      .then((res) => {
        if (!cancelled) setFoods(res.foods);
      })
      .catch((err) => {
        if (!cancelled) {
          setFoods([]);
          setError(err instanceof Error ? err.message : 'Unable to load menu items.');
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [selectedCategory, search, sort]);

  const displayedFoods = wishlistOnly
    ? foods.filter((f) => wishlistIds.includes(f.id))
    : foods;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div className="space-y-2 border-b border-[#E4DDD0] pb-6">
        <p className="text-xs font-semibold text-[#B58428] tracking-wide">
          Curated Selection
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#0F281E]">
          Our Culinary Menu
        </h1>
        <p className="text-sm text-[#4A5A52] max-w-2xl">
          Every dish is prepared fresh to order with organic produce, heritage spices, and 72-hour sourdough. Click any dish for full culinary notes and verified reviews.
        </p>
      </div>

      {/* Search, Wishlist Filter & Sort Controls */}
      <div className="flex flex-col lg:flex-row gap-4 items-stretch lg:items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-[#6B7971] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search dishes, ingredients, or flavors..."
            className="w-full pl-10 pr-9 py-2.5 rounded-lg bg-white border border-[#D4CBB8] text-sm text-[#0F281E] placeholder:text-[#8E9992] focus:outline-none focus:ring-2 focus:ring-[#C6973F]"
            aria-label="Search menu items"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6B7971] hover:text-[#0F281E]"
              aria-label="Clear search"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            aria-pressed={wishlistOnly}
            onClick={() => setWishlistOnly((prev) => !prev)}
            className={`inline-flex items-center gap-2 px-3.5 py-2.5 rounded-lg border text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
              wishlistOnly
                ? 'bg-[#0F281E] border-[#0F281E] text-[#FAF8F3]'
                : 'bg-white border-[#D4CBB8] text-[#0F281E] hover:bg-[#F4EFE6]'
            }`}
          >
            <Heart
              className={`w-4 h-4 ${
                wishlistOnly
                  ? 'fill-[#C6973F] text-[#C6973F]'
                  : wishlistCount > 0
                    ? 'fill-[#C6973F] text-[#C6973F]'
                    : 'text-[#6B7971]'
              }`}
            />
            <span>Saved Wishlist</span>
            <span className="font-mono-tabular text-xs">({wishlistCount})</span>
          </button>

          <div className="flex items-center gap-2">
            <SlidersHorizontal className="w-4 h-4 text-[#6B7971]" />
            <label htmlFor="menu-sort" className="text-xs font-medium text-[#4A5A52]">
              Sort by
            </label>
            <select
              id="menu-sort"
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="px-3.5 py-2.5 rounded-lg bg-white border border-[#D4CBB8] text-sm font-medium text-[#0F281E] focus:outline-none focus:ring-2 focus:ring-[#C6973F]"
            >
              <option value="popular">Most Popular</option>
              <option value="rating">Highest Rated</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="newest">Newest Additions</option>
            </select>
          </div>
        </div>
      </div>

      {wishlistOnly && isDemoWishlist && (
        <div className="px-4 py-2.5 rounded-lg bg-[#F4EFE6] border border-[#E4DDD0] text-xs text-[#4A5A52]">
          Guest Wishlist is saved in demo-only browser storage (`localStorage`). Sign in as a customer to save your favourites to your account.
        </div>
      )}

      {/* Category Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2">
        <button
          type="button"
          onClick={() => setSelectedCategory('all')}
          className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap shrink-0 transition-colors ${
            selectedCategory === 'all'
              ? 'bg-[#0F281E] text-[#FAF8F3]'
              : 'bg-[#F4EFE6] text-[#2E4237] hover:bg-[#E7DFCE]'
          }`}
        >
          All Dishes
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setSelectedCategory(cat.id)}
            className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap shrink-0 transition-colors ${
              selectedCategory === cat.id
                ? 'bg-[#0F281E] text-[#FAF8F3]'
                : 'bg-[#F4EFE6] text-[#2E4237] hover:bg-[#E7DFCE]'
            }`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {error && (
        <div role="alert" className="p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-800">
          {error}
        </div>
      )}

      {/* Menu Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-96 rounded-xl bg-[#EFE9DC] animate-pulse" />
          ))}
        </div>
      ) : displayedFoods.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#E4DDD0] p-12 text-center space-y-3">
          <Heart className="w-10 h-10 text-[#C6973F]/60 mx-auto" />
          <h3 className="font-display text-xl font-bold text-[#0F281E]">
            {wishlistOnly ? 'No saved dishes match your view' : 'No dishes match your filter'}
          </h3>
          <p className="text-sm text-[#5A6B62] max-w-md mx-auto">
            {wishlistOnly
              ? 'Tap the heart icon on any dish card to save your favourites here for quick ordering.'
              : 'Try clearing your search keywords or switching to another category.'}
          </p>
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setSelectedCategory('all');
              setWishlistOnly(false);
            }}
            className="px-5 py-2.5 rounded-lg bg-[#0F281E] text-[#FAF8F3] text-sm font-medium hover:bg-[#193F30] transition-colors"
          >
            Show Full Menu
          </button>
        </div>
      ) : (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.25 }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {displayedFoods.map((food) => (
            <FoodCard
              key={food.id}
              food={food}
              onAddToCart={(item) => addItem(item)}
              onViewDetails={onViewDetails}
            />
          ))}
        </motion.div>
      )}
    </div>
  );
}
