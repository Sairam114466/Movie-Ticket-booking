import { useEffect, useMemo, useState } from 'react';
import { getAllMovies } from '../../api/movies';
import { buildScreenTheatreMap, getAllTheatres, getScreensForTheatre } from '../../api/theatres';
import { createShow, getShowsForMovie } from '../../api/shows';
import { useToast } from '../../context/ToastContext';
import Loader from '../../components/Loader';

export default function AdminShows() {
  const [movies, setMovies] = useState([]);
  const [theatres, setTheatres] = useState([]);
  const [screens, setScreens] = useState([]);
  const [shows, setShows] = useState([]);
  const [screenMap, setScreenMap] = useState(new Map());
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    movieId: '', theatreId: '', screenId: '', showDate: '', showTime: '', basePrice: 250,
  });
  const { notify } = useToast();

  const load = async () => {
    setLoading(true);
    try {
      const [moviesRes, theatresRes, map] = await Promise.all([
        getAllMovies(), getAllTheatres(), buildScreenTheatreMap(),
      ]);
      setMovies(moviesRes.data || []);
      setTheatres(theatresRes.data || []);
      setScreenMap(map);
      if (moviesRes.data?.length) {
        const showsRes = await getShowsForMovie(moviesRes.data[0].id);
        setShows(showsRes.data || []);
        setForm((f) => ({ ...f, movieId: String(moviesRes.data[0].id) }));
      }
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!form.theatreId) { setScreens([]); return; }
    getScreensForTheatre(form.theatreId)
      .then((res) => setScreens(res.data || []))
      .catch((err) => notify(err.message, 'error'));
  }, [form.theatreId, notify]);

  useEffect(() => {
    if (!form.movieId) return;
    getShowsForMovie(form.movieId).then((res) => setShows(res.data || [])).catch(() => {});
  }, [form.movieId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await createShow({
        movieId: Number(form.movieId),
        screenId: Number(form.screenId),
        showDate: form.showDate,
        showTime: form.showTime,
        basePrice: Number(form.basePrice),
      });
      notify('Show scheduled.', 'success');
      const res = await getShowsForMovie(form.movieId);
      setShows(res.data || []);
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const movieTitle = useMemo(
    () => movies.find((m) => String(m.id) === form.movieId)?.title,
    [movies, form.movieId]
  );

  if (loading) return <Loader label="Loading scheduler" />;

  return (
    <div className="admin-panel">
      <form className="form admin-form" onSubmit={handleSubmit}>
        <h3>Schedule a show</h3>
        <label className="field">
          <span>Movie</span>
          <select required value={form.movieId} onChange={(e) => setForm({ ...form, movieId: e.target.value })}>
            <option value="">Select a movie&hellip;</option>
            {movies.map((m) => <option key={m.id} value={m.id}>{m.title}</option>)}
          </select>
        </label>
        <div className="form__row">
          <label className="field">
            <span>Theatre</span>
            <select required value={form.theatreId} onChange={(e) => setForm({ ...form, theatreId: e.target.value, screenId: '' })}>
              <option value="">Select a theatre&hellip;</option>
              {theatres.map((t) => <option key={t.id} value={t.id}>{t.name} &middot; {t.city}</option>)}
            </select>
          </label>
          <label className="field">
            <span>Screen</span>
            <select required value={form.screenId} onChange={(e) => setForm({ ...form, screenId: e.target.value })} disabled={!screens.length}>
              <option value="">Select a screen&hellip;</option>
              {screens.map((s) => <option key={s.id} value={s.id}>{s.name} ({s.screenType})</option>)}
            </select>
          </label>
        </div>
        <div className="form__row">
          <label className="field">
            <span>Date</span>
            <input type="date" required value={form.showDate} onChange={(e) => setForm({ ...form, showDate: e.target.value })} />
          </label>
          <label className="field">
            <span>Time</span>
            <input type="time" required value={form.showTime} onChange={(e) => setForm({ ...form, showTime: e.target.value })} />
          </label>
          <label className="field">
            <span>Base price (&#8377;)</span>
            <input type="number" min={1} required value={form.basePrice} onChange={(e) => setForm({ ...form, basePrice: e.target.value })} />
          </label>
        </div>
        <button type="submit" className="btn btn--primary" disabled={saving}>
          {saving ? 'Scheduling&hellip;' : 'Schedule show'}
        </button>
      </form>

      <div className="admin-list">
        <h3>Shows for {movieTitle || 'selected movie'} ({shows.length})</h3>
        <table className="admin-table">
          <thead><tr><th>Theatre</th><th>Screen</th><th>Date</th><th>Time</th><th>Price</th></tr></thead>
          <tbody>
            {shows.map((s) => {
              const info = screenMap.get(s.screen?.id) || {};
              return (
                <tr key={s.id}>
                  <td>{info.theatreName || '—'}</td>
                  <td>{s.screen?.name}</td>
                  <td>{s.showDate}</td>
                  <td>{s.showTime}</td>
                  <td>&#8377;{s.basePrice?.toFixed(0)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
