import { NavLink, Route, Routes } from 'react-router-dom';
import AdminMovies from './AdminMovies';
import AdminTheatres from './AdminTheatres';
import AdminShows from './AdminShows';

export default function AdminDashboard() {
  const linkClass = ({ isActive }) => 'admin-tab' + (isActive ? ' admin-tab--active' : '');

  return (
    <div className="page">
      <div className="section__header">
        <h2>Admin console</h2>
      </div>
      <nav className="admin-tabs">
        <NavLink to="/admin" end className={linkClass}>Movies</NavLink>
        <NavLink to="/admin/theatres" className={linkClass}>Theatres &amp; Screens</NavLink>
        <NavLink to="/admin/shows" className={linkClass}>Shows</NavLink>
      </nav>

      <Routes>
        <Route index element={<AdminMovies />} />
        <Route path="theatres" element={<AdminTheatres />} />
        <Route path="shows" element={<AdminShows />} />
      </Routes>
    </div>
  );
}
