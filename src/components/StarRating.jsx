export default function StarRating({ value = 0, onChange, size = 'md' }) {
  const stars = [1, 2, 3, 4, 5];
  const interactive = typeof onChange === 'function';

  return (
    <div className={`star-rating star-rating--${size} ${interactive ? 'star-rating--interactive' : ''}`}>
      {stars.map((s) => (
        <span
          key={s}
          className={s <= Math.round(value) ? 'star star--filled' : 'star'}
          onClick={() => interactive && onChange(s)}
          role={interactive ? 'button' : undefined}
          aria-label={interactive ? `Rate ${s} star${s > 1 ? 's' : ''}` : undefined}
        >
          &#9733;
        </span>
      ))}
    </div>
  );
}
