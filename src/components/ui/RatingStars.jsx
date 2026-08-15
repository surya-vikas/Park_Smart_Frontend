import { Star } from 'lucide-react';

export const RatingStars = ({ rating, size = 16 }) => {
  const stars = [1, 2, 3, 4, 5];
  return (
    <div className="flex items-center gap-0.5">
      {stars.map((s) => (
        <Star
          key={s}
          size={size}
          className={
            s <= Math.round(rating || 0) ? 'fill-amber-400 text-amber-400' : 'text-slate-300'
          }
        />
      ))}
    </div>
  );
};