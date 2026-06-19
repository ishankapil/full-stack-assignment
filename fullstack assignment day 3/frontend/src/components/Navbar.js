import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Navbar.css';

const roleBadgeColor = {
  ADMIN: '#ef4444',
  THEATRE_OWNER: '#f59e0b',
  USER: '#6c63ff',
};

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <span className="brand-icon">⬡</span>
        <span className="brand-name">AuthService</span>
      </div>
      <div className="navbar-right">
        {user && (
          <>
            <div className="user-info">
              <span className="user-name">{user.name}</span>
              <span className="role-badge" style={{ background: roleBadgeColor[user.role] + '22', color: roleBadgeColor[user.role], border: `1px solid ${roleBadgeColor[user.role]}44` }}>
                {user.role}
              </span>
            </div>
            <button className="logout-btn" onClick={handleLogout}>Logout</button>
          </>
        )}
      </div>
    </nav>
  );
}
