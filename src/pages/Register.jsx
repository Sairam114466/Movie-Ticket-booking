import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth, GENRES } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function Register() {
  const { register, authLoading } = useAuth();
  const { notify } = useToast();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '' });
  const [preferredGenres, setPreferredGenres] = useState([]);
  const [error, setError] = useState('');

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const toggleGenre = (genre) => {
    setPreferredGenres((prev) =>
      prev.includes(genre) ? prev.filter((g) => g !== genre) : [...prev, genre]
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await register({ ...form, preferredGenres });
      notify('Account created &mdash; enjoy the show!', 'success');
      navigate('/', { replace: true });
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="auth-page">
      <div className="ticket-stub ticket-stub--wide">
        <div className="ticket-stub__main">
          <p className="hero__eyebrow">First Visit</p>
          <h1>Create your account</h1>
          <p className="auth-page__lead">Tell us what you like and we&rsquo;ll start recommending right away.</p>

          {error && <div className="alert alert--error">{error}</div>}

          <form onSubmit={handleSubmit} className="form">
            <div className="form__row">
              <label className="field">
                <span>Full name</span>
                <input type="text" name="name" required value={form.name} onChange={handleChange} placeholder="Jordan Rivera" />
              </label>
              <label className="field">
                <span>Phone (optional)</span>
                <input type="tel" name="phone" value={form.phone} onChange={handleChange} placeholder="9876543210" />
              </label>
            </div>
            <label className="field">
              <span>Email</span>
              <input type="email" name="email" required value={form.email} onChange={handleChange} placeholder="you@example.com" />
            </label>
            <label className="field">
              <span>Password</span>
              <input type="password" name="password" required minLength={6} value={form.password} onChange={handleChange} placeholder="At least 6 characters" />
            </label>

            <div className="field">
              <span>Genres you enjoy (optional, helps recommendations)</span>
              <div className="genre-filter">
                {GENRES.map((g) => (
                  <button
                    type="button"
                    key={g}
                    className={preferredGenres.includes(g) ? 'chip chip--active' : 'chip'}
                    onClick={() => toggleGenre(g)}
                  >
                    {g}
                  </button>
                ))}
              </div>
            </div>

            <button type="submit" className="btn btn--primary btn--block" disabled={authLoading}>
              {authLoading ? 'Creating account&hellip;' : 'Sign up'}
            </button>
          </form>

          <p className="auth-page__switch">
            Already have an account? <Link to="/login">Log in</Link>
          </p>
        </div>
        <div className="ticket-stub__perforation" aria-hidden="true" />
        <div className="ticket-stub__side">
          <span>MARQUEE</span>
        </div>
      </div>
    </div>
  );
}
