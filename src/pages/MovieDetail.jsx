import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { getMovieById } from '../api/movies';
import { getShowsForMovie } from '../api/shows';
import { buildScreenTheatreMap } from '../api/theatres';
import { addReview, getReviewsForMovie } from '../api/reviews';
import { getSimilarMovies } from '../api/recommendations';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import Loader from '../components/Loader';
import StarRating from '../components/StarRating';
import MovieCard from '../components/MovieCard';

function formatDate(dateStr) {
  return new Date(dateStr + 'T00:00:00').toLocaleDateString(undefined, {
    weekday: 'short', month: 'short', day: 'numeric',
  });
}

function formatTime(timeStr) {
  const [h, m] = timeStr.split(':');
  const d = new Date();
  d.setHours(+h, +m);
  return d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
}

export default function MovieDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const { notify } = useToast();
  const navigate = useNavigate();

  const [movie, setMovie] = useState(null);
  const [shows, setShows] = useState([]);
  const [screenMap, setScreenMap] = useState(new Map());
  const [reviews, setReviews] = useState([]);
  const [similar, setSimilar] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '' });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let ignore = false;
    setLoading(true);
    Promise.all([
      getMovieById(id),
      getShowsForMovie(id),
      buildScreenTheatreMap(),
      getReviewsForMovie(id),
      getSimilarMovies(id, 6),
    ])
      .then(([movieRes, showsRes, map, reviewsRes, similarRes]) => {
        if (ignore) return;
        setMovie(movieRes.data);
        setShows(showsRes.data || []);
        setScreenMap(map);
        setReviews(reviewsRes.data || []);
        setSimilar(similarRes.data || []);
      })
      .catch((err) => notify(err.message, 'error'))
      .finally(() => { if (!ignore) setLoading(false); });
    return () => { ignore = true; };
  }, [id, notify]);

  const showsByTheatre = useMemo(() => {
    const groups = new Map();
    for (const show of shows) {
      const info = screenMap.get(show.screen?.id) || {};
      const key = info.theatreName || show.screen?.name || 'Theatre';
      if (!groups.has(key)) groups.set(key, { city: info.city, screenName: info.screenName, shows: [] });
      groups.get(key).shows.push(show);
    }
    return [...groups.entries()];
  }, [shows, screenMap]);

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await addReview({ movieId: Number(id), rating: reviewForm.rating, comment: reviewForm.comment });
      const res = await getReviewsForMovie(id);
      setReviews(res.data || []);
      setReviewForm({ rating: 5, comment: '' });
      notify('Thanks for rating this one!', 'success');
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="page"><Loader label="Fetching the reel" /></div>;
  if (!movie) return <div className="page"><p className="empty-state">Movie not found.</p></div>;

  return (
    <div className="page">
      <section className="movie-detail">
        <img
          src={movie.posterUrl || undefined}
          alt={`${movie.title} poster`}
          className="movie-detail__poster"
          onError={(e) => { e.currentTarget.style.display = 'none'; }}
        />
        <div className="movie-detail__info">
          <p className="hero__eyebrow">{movie.certification || 'NR'} &middot; {movie.language || 'N/A'}</p>
          <h1>{movie.title}</h1>
          <p className="movie-detail__meta">
            {(movie.genres || []).join(' · ')} {movie.durationMinutes ? `· ${movie.durationMinutes} min` : ''}
            {movie.releaseDate ? ` · ${new Date(movie.releaseDate).getFullYear()}` : ''}
          </p>
          <div className="movie-detail__rating">
            <StarRating value={movie.averageRating} />
            <span>{movie.averageRating?.toFixed(1) ?? '0.0'} ({reviews.length} review{reviews.length === 1 ? '' : 's'})</span>
          </div>
          <p className="movie-detail__desc">{movie.description || 'No synopsis available yet.'}</p>
        </div>
      </section>

      <section className="section">
        <div className="section__header"><h2>Showtimes</h2></div>
        {showsByTheatre.length === 0 ? (
          <p className="empty-state">No shows scheduled yet &mdash; check back soon.</p>
        ) : (
          <div className="theatre-shows">
            {showsByTheatre.map(([theatreName, group]) => (
              <div className="theatre-shows__card" key={theatreName}>
                <div className="theatre-shows__head">
                  <h3>{theatreName}</h3>
                  {group.city && <span>{group.city}</span>}
                </div>
                <div className="theatre-shows__times">
                  {group.shows
                    .sort((a, b) => (a.showDate + a.showTime).localeCompare(b.showDate + b.showTime))
                    .map((show) => (
                      <button
                        key={show.id}
                        className="showtime-chip"
                        onClick={() => {
                          if (!user) { navigate('/login', { state: { from: { pathname: `/booking/${show.id}` } } }); return; }
                          navigate(`/booking/${show.id}`);
                        }}
                      >
                        <span className="showtime-chip__date">{formatDate(show.showDate)}</span>
                        <span className="showtime-chip__time">{formatTime(show.showTime)}</span>
                        <span className="showtime-chip__price">&#8377;{show.basePrice.toFixed(0)}+</span>
                      </button>
                    ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {similar.length > 0 && (
        <section className="section">
          <div className="section__header"><h2>You might also like</h2></div>
          <div className="movie-grid">
            {similar.map((rec) => (
              <MovieCard key={rec.movie.id} movie={rec.movie} reason={rec.reason} />
            ))}
          </div>
        </section>
      )}

      <section className="section">
        <div className="section__header"><h2>Reviews</h2></div>

        {user && (
          <form className="review-form" onSubmit={handleReviewSubmit}>
            <StarRating value={reviewForm.rating} onChange={(v) => setReviewForm((f) => ({ ...f, rating: v }))} size="lg" />
            <textarea
              placeholder="What did you think?"
              value={reviewForm.comment}
              onChange={(e) => setReviewForm((f) => ({ ...f, comment: e.target.value }))}
              rows={3}
            />
            <button type="submit" className="btn btn--primary" disabled={submitting}>
              {submitting ? 'Posting&hellip;' : 'Post review'}
            </button>
          </form>
        )}

        {reviews.length === 0 ? (
          <p className="empty-state">No reviews yet &mdash; be the first to rate this movie.</p>
        ) : (
          <ul className="review-list">
            {reviews.map((r) => (
              <li key={r.id} className="review-list__item">
                <div className="review-list__head">
                  <StarRating value={r.rating} size="sm" />
                  <span>{r.user?.name || 'Moviegoer'}</span>
                </div>
                {r.comment && <p>{r.comment}</p>}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
