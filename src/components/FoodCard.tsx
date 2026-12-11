import { MessageSquare, Plus } from 'lucide-react';
import type { FoodItem } from '../types';
import { DishImage } from './DishImage';
import { StarRating } from './StarRating';

interface FoodCardProps {
  food: FoodItem;
  onAddToCart: (food: FoodItem) => void;
  onViewReviews: (food: FoodItem) => void;
}

export function FoodCard({ food, onAddToCart, onViewReviews }: FoodCardProps) {
  const hasDiscount = food.isSpecialOffer && food.discountPercent > 0;
  const effectivePrice = hasDiscount
    ? Math.round(food.price * (1 - food.discountPercent / 100) * 100) / 100
    : food.price;

  return (
    <article className="group bg-white rounded-xl border border-[#E4DDD0] overflow-hidden flex flex-col transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg">
      <div className="relative aspect-[4/3] overflow-hidden bg-[#14281E]">
        <DishImage
          src={food.image}
          alt={food.name}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        {hasDiscount && (
          <div className="absolute top-3 left-3 bg-[#0F281E]/90 text-[#FAF8F3] px-2.5 py-1 rounded text-xs font-mono-tabular font-semibold tracking-wide">
            Save {food.discountPercent}%
          </div>
        )}
      </div>

      <div className="p-5 flex-1 flex flex-col">
        <div className="flex items-center justify-between gap-2 text-xs text-[#6B7971] mb-1.5">
          <span className="truncate">
            {food.categoryName} · {food.dietaryTag}
          </span>
          <span className="font-mono-tabular shrink-0">{food.prepTimeMinutes} min</span>
        </div>

        <h3 className="font-display text-lg font-bold text-[#0F281E] leading-snug mb-2">
          {food.name}
        </h3>

        <p className="text-sm text-[#4A5A52] leading-relaxed line-clamp-2 mb-4 flex-1">
          {food.description}
        </p>

        <div className="flex items-center justify-between gap-2 pb-4 mb-4 border-b border-[#EFE9DC]">
          <div className="flex items-center gap-1.5 text-xs text-[#4A5A52]">
            <StarRating rating={food.avgRating} size="sm" />
            <span className="font-mono-tabular font-semibold text-[#0F281E]">
              {food.avgRating > 0 ? food.avgRating.toFixed(1) : 'New'}
            </span>
            <span className="text-[#6B7971]">({food.reviewCount} reviews)</span>
          </div>

          <div className="text-right shrink-0">
            {hasDiscount ? (
              <div className="flex items-baseline gap-1.5">
                <span className="text-xs text-[#8E9992] line-through font-mono-tabular">
                  ${food.price.toFixed(2)}
                </span>
                <span className="font-mono-tabular text-base font-bold text-[#0F281E]">
                  ${effectivePrice.toFixed(2)}
                </span>
              </div>
            ) : (
              <span className="font-mono-tabular text-base font-bold text-[#0F281E]">
                ${food.price.toFixed(2)}
              </span>
            )}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => onViewReviews(food)}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-lg border border-[#D4CBB8] text-[#0F281E] text-xs font-semibold hover:bg-[#F4EFE6] transition-colors whitespace-nowrap shrink-0"
          >
            <MessageSquare className="w-3.5 h-3.5 text-[#B58428]" />
            <span>View Reviews</span>
          </button>

          <button
            type="button"
            onClick={() => onAddToCart(food)}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-lg bg-[#0F281E] text-[#FAF8F3] text-xs font-semibold hover:bg-[#1A4232] transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="w-3.5 h-3.5 text-[#C6973F]" />
            <span>Add to Cart</span>
          </button>
        </div>
      </div>
    </article>
  );
}
