import { Star } from 'lucide-react';

interface StarRatingProps {
  rating: number;
  size?: 'sm' | 'md' | 'lg';
  interactive?: boolean;
  onChange?: (rating: number) => void;
}

export function StarRating({
  rating,
  size = 'sm',
  interactive = false,
  onChange,
}: StarRatingProps) {
  const sizeClass =
    size === 'lg' ? 'w-5 h-5' : size === 'md' ? 'w-4 h-4' : 'w-3.5 h-3.5';

  return (
    <div
      className="inline-flex items-center gap-0.5"
      aria-label={`Rated ${rating} out of 5 stars`}
    >
      {[1, 2, 3, 4, 5].map((star) => {
        const filled = star <= Math.round(rating);
        if (interactive && onChange) {
          return (
            <button
              key={star}
              type="button"
              onClick={() => onChange(star)}
              className="p-0.5 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C6973F] transition-transform hover:scale-110"
              aria-label={`Rate ${star} star${star > 1 ? 's' : ''}`}
            >
              <Star
                className={`${sizeClass} ${
                  star <= rating
                    ? 'fill-[#C6973F] text-[#C6973F]'
                    : 'text-[#C8BFB0] hover:text-[#C6973F]'
                }`}
              />
            </button>
          );
        }
        return (
          <Star
            key={star}
            className={`${sizeClass} ${
              filled ? 'fill-[#C6973F] text-[#C6973F]' : 'text-[#D6CEC0]'
            }`}
          />
        );
      })}
    </div>
  );
}
