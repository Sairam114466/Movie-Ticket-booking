import { useEffect, useState } from 'react';
import { createMovie, deleteMovie, getAllMovies } from '../../api/movies';
import { GENRES } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import Loader from '../../components/Loader';

const EMPTY_FORM = {
  title: '', description: '', genres: [], language: '', durationMinutes: '',
  releaseDate: '', certification: '', posterUrl: '',
};

export default function AdminMovies() {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const { notify } = useToast();

  const load = () => {
    setLoading(true);
    getAllMovies()
      .then((res) => setMovies(res.data || []))
      .catch((err) => notify(err.message, 'error'))
      .finally(() => setLoading(false));
  };

  useEffect(load, []); // eslint-disable-line react-hooks/exhaustive-deps

  const toggleGenre = (g) => {
    setForm((f) => ({
      ...f,
      genres: f.genres.includes(g) ? f.genres.filter((x) => x !== g) : [...f.genres, g],
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await createMovie({ ...form, durationMinutes: Number(form.durationMinutes) || 0 });
      notify('Movie added to the catalog.', 'success');
      setForm(EMPTY_FORM);
      load();
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this movie?')) return;
    try {
      await deleteMovie(id);
      notify('Movie deleted.', 'success');
      load();
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  return (
    <div className="admin-panel">
      <form className="form admin-form" onSubmit={handleSubmit}>
        <h3>Add a movie</h3>
        <div className="form__row">
          <label className="field">
            <span>Title</span>
            <input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          </label>
          <label className="field">
            <span>Language</span>
            <input value={form.language} onChange={(e) => setForm({ ...form, language: e.target.value })} placeholder="English" />
          </label>
        </div>
        <label className="field">
          <span>Description</span>
          <textarea rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
        </label>
        <div className="form__row">
          <label className="field">
            <span>Duration (minutes)</span>
            <input type="number" min={1} value={form.durationMinutes} onChange={(e) => setForm({ ...form, durationMinutes: e.target.value })} />
          </label>
          <label className="field">
            <span>Release date</span>
            <input type="date" value={form.releaseDate} onChange={(e) => setForm({ ...form, releaseDate: e.target.value })} />
          </label>
          <label className="field">
            <span>Certification</span>
            <input value={form.certification} onChange={(e) => setForm({ ...form, certification: e.target.value })} placeholder="PG-13" />
          </label>
        </div>
        <label className="field">
          <span>Poster URL</span>
          <input value={form.posterUrl} onChange={(e) => setForm({ ...form, posterUrl: e.target.value })} placeholder="https://&hellip;" />
        </label>
        <div className="field">
          <span>Genres</span>
          <div className="genre-filter">
            {GENRES.map((g) => (
              <button type="button" key={g} className={form.genres.includes(g) ? 'chip chip--active' : 'chip'} onClick={() => toggleGenre(g)}>
                {g}
              </button>
            ))}
          </div>
        </div>
        <button type="submit" className="btn btn--primary" disabled={saving}>
          {saving ? 'Saving&hellip;' : 'Add movie'}
        </button>
      </form>

      <div className="admin-list">
        <h3>Catalog ({movies.length})</h3>
        {loading ? <Loader label="Loading catalog" /> : (
          <table className="admin-table">
            <thead>
              <tr><th>Title</th><th>Genres</th><th>Rating</th><th></th></tr>
            </thead>
            <tbody>
              {movies.map((m) => (
                <tr key={m.id}>
                  <td>{m.title}</td>
                  <td>{(m.genres || []).join(', ')}</td>
                  <td>{m.averageRating?.toFixed(1) ?? '—'}</td>
                  <td><button className="btn btn--ghost btn--sm" onClick={() => handleDelete(m.id)}>Delete</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
