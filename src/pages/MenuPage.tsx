import { Search, SlidersHorizontal, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { FoodCard } from '../components/FoodCard';
import { useCart } from '../context/CartContext';
import { apiRequest } from '../services/api';
import type { Category, FoodItem } from '../types';

interface MenuPageProps {
  onViewReviews: (food: FoodItem) => void;
}

export function MenuPage({ onViewReviews }: MenuPageProps) {
  const { addItem } = useCart();
  const [categories, setCategories] = useState<Category[]>([]);
  const [foods, setFoods] = useState<FoodItem[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [search, setSearch] = useState<string>('');
  const [sort, setSort] = useState<string>('popular');
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    apiRequest<{ categories: Category[] }>('/categories')
      .then((res) => setCategories(res.categories))
      .catch(() => setCategories([]));
  }, []);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    const params = new URLSearchParams();
    if (selectedCategory !== 'all') params.set('category', selectedCategory);
    if (search.trim()) params.set('search', search.trim());
    params.set('sort', sort);

    apiRequest<{ foods: FoodItem[] }>(`/foods?${params.toString()}`)
      .then((res) => {
        if (!cancelled) setFoods(res.foods);
      })
      .catch(() => {
        if (!cancelled) setFoods([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [selectedCategory, search, sort]);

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
          Every dish is prepared fresh to order with organic produce, heritage spices, and 72-hour sourdough. Filter by category or sort by guest ratings.
        </p>
      </div>

      {/* Search & Sort Controls */}
      <div className="flex flex-col md:flex-row gap-4 items-stretch md:items-center justify-between">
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

        <div className="flex items-center gap-2.5">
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

      {/* Menu Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-96 rounded-xl bg-[#EFE9DC] animate-pulse" />
          ))}
        </div>
      ) : foods.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#E4DDD0] p-12 text-center space-y-3">
          <h3 className="font-display text-xl font-bold text-[#0F281E]">
            No dishes match your filter
          </h3>
          <p className="text-sm text-[#5A6B62]">
            Try clearing your search keywords or switching to another category.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setSelectedCategory('all');
            }}
            className="px-5 py-2.5 rounded-lg bg-[#0F281E] text-[#FAF8F3] text-sm font-medium hover:bg-[#193F30] transition-colors"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {foods.map((food) => (
            <FoodCard
              key={food.id}
              food={food}
              onAddToCart={(item) => addItem(item)}
              onViewReviews={onViewReviews}
            />
          ))}
        </div>
      )}
    </div>
  );
}
