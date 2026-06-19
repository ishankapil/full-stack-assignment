import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function roleHome(role) {
  if (role === 'admin') return '/admin/dashboard';
  if (role === 'owner') return '/owner/dashboard';
  return '/user/dashboard';
}

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to={user ? roleHome(user.role) : '/login'} className="brand">
          <span className="brand-badge">C</span>
          <span>CineVerse</span>
        </Link>

        <nav className="nav-links">
          <NavLink to="/movies">Movies</NavLink>
          <NavLink to="/booking/location">Book Tickets</NavLink>
          {user?.role === 'user' && <NavLink to="/user/bookings">History</NavLink>}
          {user?.role === 'owner' && <NavLink to="/owner/shows">Owner Panel</NavLink>}
          {user?.role === 'admin' && <NavLink to="/admin/reports">Admin Panel</NavLink>}
        </nav>

        <div className="nav-actions">
          {user ? (
            <>
              <span className="user-chip">{user.name} • {user.role}</span>
              <button className="btn btn-secondary" onClick={handleLogout}>Logout</button>
            </>
          ) : (
            <>
              <Link className="btn btn-secondary" to="/login">Login</Link>
              <Link className="btn btn-primary" to="/signup">Signup</Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
