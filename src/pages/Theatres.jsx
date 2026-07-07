import { useEffect, useMemo, useState } from 'react';
import { getAllTheatres } from '../api/theatres';
import { useToast } from '../context/ToastContext';
import Loader from '../components/Loader';

export default function Theatres() {
  const [theatres, setTheatres] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cityFilter, setCityFilter] = useState('All');
  const { notify } = useToast();

  useEffect(() => {
    let ignore = false;
    getAllTheatres()
      .then((res) => { if (!ignore) setTheatres(res.data || []); })
      .catch((err) => notify(err.message, 'error'))
      .finally(() => { if (!ignore) setLoading(false); });
    return () => { ignore = true; };
  }, [notify]);

  const cities = useMemo(() => ['All', ...new Set(theatres.map((t) => t.city))], [theatres]);
  const filtered = cityFilter === 'All' ? theatres : theatres.filter((t) => t.city === cityFilter);

  return (
    <div className="page">
      <section className="section">
        <div className="section__header">
          <h2>Theatres</h2>
          <div className="genre-filter">
            {cities.map((c) => (
              <button
                key={c}
                className={cityFilter === c ? 'chip chip--active' : 'chip'}
                onClick={() => setCityFilter(c)}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <Loader label="Locating cinemas" />
        ) : filtered.length === 0 ? (
          <p className="empty-state">No theatres registered yet.</p>
        ) : (
          <div className="theatre-grid">
            {filtered.map((t) => (
              <div className="theatre-card" key={t.id}>
                <h3>{t.name}</h3>
                <p>{t.city}</p>
                {t.address && <p className="theatre-card__address">{t.address}</p>}
                <p className="theatre-card__screens">{t.screens?.length || 0} screen{(t.screens?.length || 0) === 1 ? '' : 's'}</p>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
