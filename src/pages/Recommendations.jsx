import { useEffect, useState } from 'react';
import { getRecommendationsForMe } from '../api/recommendations';
import { useToast } from '../context/ToastContext';
import Loader from '../components/Loader';
import MovieCard from '../components/MovieCard';

export default function Recommendations() {
  const [recs, setRecs] = useState([]);
  const [loading, setLoading] = useState(true);
  const { notify } = useToast();

  useEffect(() => {
    let ignore = false;
    getRecommendationsForMe(12)
      .then((res) => { if (!ignore) setRecs(res.data || []); })
      .catch((err) => notify(err.message, 'error'))
      .finally(() => { if (!ignore) setLoading(false); });
    return () => { ignore = true; };
  }, [notify]);

  return (
    <div className="page">
      <section className="section">
        <div className="section__header">
          <h2>Picked for you</h2>
        </div>
        <p className="section__lead">
          Built from your signup preferences, booking history and ratings &mdash; the more you rate, the sharper this gets.
        </p>

        {loading ? (
          <Loader label="Reading your taste profile" />
        ) : recs.length === 0 ? (
          <p className="empty-state">Rate a few movies or book a show to unlock personalised picks.</p>
        ) : (
          <div className="movie-grid">
            {recs.map((rec) => (
              <div key={rec.movie.id} className="rec-card">
                <MovieCard movie={rec.movie} reason={rec.reason} />
                <div className="rec-card__score">
                  <div className="rec-card__score-bar">
                    <span style={{ width: `${Math.min(100, rec.matchScore)}%` }} />
                  </div>
                  <span className="rec-card__score-label">{Math.round(rec.matchScore)}% match</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
