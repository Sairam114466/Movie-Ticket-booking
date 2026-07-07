import { Link } from 'react-router-dom';

const FALLBACK_POSTER =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="300" height="440" viewBox="0 0 300 440">
       <rect width="300" height="440" fill="#221f26"/>
       <text x="150" y="225" font-family="Inter, sans-serif" font-size="16" fill="#8c8690" text-anchor="middle">No poster yet</text>
     </svg>`
  );

export default function MovieCard({ movie, reason }) {
  return (
    <Link to={`/movies/${movie.id}`} className="movie-card">
      <div className="movie-card__poster-wrap">
        <img
          src={movie.posterUrl || FALLBACK_POSTER}
          alt={`${movie.title} poster`}
          className="movie-card__poster"
          onError={(e) => { e.currentTarget.src = FALLBACK_POSTER; }}
          loading="lazy"
        />
        {movie.averageRating > 0 && (
          <span className="movie-card__rating">&#9733; {movie.averageRating.toFixed(1)}</span>
        )}
      </div>
      <div className="movie-card__body">
        <h3 className="movie-card__title">{movie.title}</h3>
        <p className="movie-card__meta">
          {(movie.genres || []).slice(0, 2).join(' · ')}
          {movie.durationMinutes ? ` · ${movie.durationMinutes} min` : ''}
        </p>
        {reason && <p className="movie-card__reason">{reason}</p>}
      </div>
    </Link>
  );
}
