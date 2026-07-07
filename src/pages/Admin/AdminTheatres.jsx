import { useEffect, useState } from 'react';
import { createScreen, createTheatre, getAllTheatres } from '../../api/theatres';
import { useToast } from '../../context/ToastContext';
import Loader from '../../components/Loader';

const SCREEN_TYPES = ['TWO_D', 'THREE_D', 'IMAX', 'FOUR_DX'];

export default function AdminTheatres() {
  const [theatres, setTheatres] = useState([]);
  const [loading, setLoading] = useState(true);
  const { notify } = useToast();

  const [theatreForm, setTheatreForm] = useState({ name: '', city: '', address: '' });
  const [screenForm, setScreenForm] = useState({ theatreId: '', name: '', screenType: 'TWO_D', rows: 8, seatsPerRow: 10 });
  const [savingTheatre, setSavingTheatre] = useState(false);
  const [savingScreen, setSavingScreen] = useState(false);

  const load = () => {
    setLoading(true);
    getAllTheatres()
      .then((res) => setTheatres(res.data || []))
      .catch((err) => notify(err.message, 'error'))
      .finally(() => setLoading(false));
  };

  useEffect(load, []); // eslint-disable-line react-hooks/exhaustive-deps

  const handleTheatreSubmit = async (e) => {
    e.preventDefault();
    setSavingTheatre(true);
    try {
      await createTheatre(theatreForm);
      notify('Theatre created.', 'success');
      setTheatreForm({ name: '', city: '', address: '' });
      load();
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setSavingTheatre(false);
    }
  };

  const handleScreenSubmit = async (e) => {
    e.preventDefault();
    setSavingScreen(true);
    try {
      await createScreen({
        ...screenForm,
        theatreId: Number(screenForm.theatreId),
        rows: Number(screenForm.rows),
        seatsPerRow: Number(screenForm.seatsPerRow),
      });
      notify('Screen created with seat layout.', 'success');
      setScreenForm({ theatreId: '', name: '', screenType: 'TWO_D', rows: 8, seatsPerRow: 10 });
      load();
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setSavingScreen(false);
    }
  };

  return (
    <div className="admin-panel">
      <form className="form admin-form" onSubmit={handleTheatreSubmit}>
        <h3>Add a theatre</h3>
        <div className="form__row">
          <label className="field">
            <span>Name</span>
            <input required value={theatreForm.name} onChange={(e) => setTheatreForm({ ...theatreForm, name: e.target.value })} />
          </label>
          <label className="field">
            <span>City</span>
            <input required value={theatreForm.city} onChange={(e) => setTheatreForm({ ...theatreForm, city: e.target.value })} />
          </label>
        </div>
        <label className="field">
          <span>Address</span>
          <input value={theatreForm.address} onChange={(e) => setTheatreForm({ ...theatreForm, address: e.target.value })} />
        </label>
        <button type="submit" className="btn btn--primary" disabled={savingTheatre}>
          {savingTheatre ? 'Saving&hellip;' : 'Add theatre'}
        </button>
      </form>

      <form className="form admin-form" onSubmit={handleScreenSubmit}>
        <h3>Add a screen</h3>
        <label className="field">
          <span>Theatre</span>
          <select required value={screenForm.theatreId} onChange={(e) => setScreenForm({ ...screenForm, theatreId: e.target.value })}>
            <option value="">Select a theatre&hellip;</option>
            {theatres.map((t) => <option key={t.id} value={t.id}>{t.name} &middot; {t.city}</option>)}
          </select>
        </label>
        <div className="form__row">
          <label className="field">
            <span>Screen name</span>
            <input required value={screenForm.name} onChange={(e) => setScreenForm({ ...screenForm, name: e.target.value })} placeholder="Screen 1" />
          </label>
          <label className="field">
            <span>Type</span>
            <select value={screenForm.screenType} onChange={(e) => setScreenForm({ ...screenForm, screenType: e.target.value })}>
              {SCREEN_TYPES.map((t) => <option key={t} value={t}>{t.replace('_', '')}</option>)}
            </select>
          </label>
        </div>
        <div className="form__row">
          <label className="field">
            <span>Rows</span>
            <input type="number" min={1} value={screenForm.rows} onChange={(e) => setScreenForm({ ...screenForm, rows: e.target.value })} />
          </label>
          <label className="field">
            <span>Seats per row</span>
            <input type="number" min={1} value={screenForm.seatsPerRow} onChange={(e) => setScreenForm({ ...screenForm, seatsPerRow: e.target.value })} />
          </label>
        </div>
        <button type="submit" className="btn btn--primary" disabled={savingScreen}>
          {savingScreen ? 'Saving&hellip;' : 'Add screen'}
        </button>
      </form>

      <div className="admin-list">
        <h3>Theatres ({theatres.length})</h3>
        {loading ? <Loader label="Loading theatres" /> : (
          <table className="admin-table">
            <thead><tr><th>Name</th><th>City</th><th>Screens</th></tr></thead>
            <tbody>
              {theatres.map((t) => (
                <tr key={t.id}>
                  <td>{t.name}</td>
                  <td>{t.city}</td>
                  <td>{t.screens?.length || 0}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
