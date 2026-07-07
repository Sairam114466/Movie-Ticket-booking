import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function Login() {
  const { login, authLoading } = useAuth();
  const { notify } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');

  const from = location.state?.from?.pathname || '/';

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await login(form.email, form.password);
      notify('Welcome back!', 'success');
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="auth-page">
      <div className="ticket-stub">
        <div className="ticket-stub__main">
          <p className="hero__eyebrow">Admit One</p>
          <h1>Log in</h1>
          <p className="auth-page__lead">Welcome back to the box office.</p>

          {error && <div className="alert alert--error">{error}</div>}

          <form onSubmit={handleSubmit} className="form">
            <label className="field">
              <span>Email</span>
              <input type="email" name="email" required value={form.email} onChange={handleChange} placeholder="you@example.com" />
            </label>
            <label className="field">
              <span>Password</span>
              <input type="password" name="password" required value={form.password} onChange={handleChange} placeholder="&bull;&bull;&bull;&bull;&bull;&bull;" />
            </label>
            <button type="submit" className="btn btn--primary btn--block" disabled={authLoading}>
              {authLoading ? 'Signing in&hellip;' : 'Log in'}
            </button>
          </form>

          <p className="auth-page__switch">
            New here? <Link to="/register">Create an account</Link>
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
