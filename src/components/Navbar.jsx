import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setMenuOpen(false);
    navigate('/');
  };

  const linkClass = ({ isActive }) => 'navlink' + (isActive ? ' navlink--active' : '');

  return (
    <header className="navbar">
      <div className="navbar__inner">
        <Link to="/" className="navbar__brand" onClick={() => setMenuOpen(false)}>
          <span className="navbar__brand-mark">&#9733;</span>
          MARQUEE
        </Link>

        <button
          className="navbar__toggle"
          aria-label="Toggle navigation"
          onClick={() => setMenuOpen((o) => !o)}
        >
          <span />
          <span />
          <span />
        </button>

        <nav className={`navbar__links ${menuOpen ? 'navbar__links--open' : ''}`}>
          <NavLink to="/" end className={linkClass} onClick={() => setMenuOpen(false)}>Now Showing</NavLink>
          <NavLink to="/theatres" className={linkClass} onClick={() => setMenuOpen(false)}>Theatres</NavLink>
          {user && (
            <NavLink to="/recommendations" className={linkClass} onClick={() => setMenuOpen(false)}>For You</NavLink>
          )}
          {user && (
            <NavLink to="/my-bookings" className={linkClass} onClick={() => setMenuOpen(false)}>My Tickets</NavLink>
          )}
          {isAdmin && (
            <NavLink to="/admin" className={linkClass} onClick={() => setMenuOpen(false)}>Admin</NavLink>
          )}

          <div className="navbar__auth">
            {user ? (
              <>
                <span className="navbar__hello">Hi, {user.name?.split(' ')[0]}</span>
                <button className="btn btn--ghost btn--sm" onClick={handleLogout}>Log out</button>
              </>
            ) : (
              <>
                <Link to="/login" className="btn btn--ghost btn--sm" onClick={() => setMenuOpen(false)}>Log in</Link>
                <Link to="/register" className="btn btn--primary btn--sm" onClick={() => setMenuOpen(false)}>Sign up</Link>
              </>
            )}
          </div>
        </nav>
      </div>
    </header>
  );
}
