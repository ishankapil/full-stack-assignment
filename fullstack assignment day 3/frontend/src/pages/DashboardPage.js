import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { authAPI } from '../services/api';
import './DashboardPage.css';

const roleConfig = {
  ADMIN: {
    color: '#ef4444',
    icon: '🛡️',
    label: 'Administrator',
    description: 'Full system access — manage users, roles, and all platform data.',
    features: ['User Management', 'Role Assignment', 'System Logs', 'All Dashboards'],
  },
  THEATRE_OWNER: {
    color: '#f59e0b',
    icon: '🎭',
    label: 'Theatre Owner',
    description: 'Manage your theatre properties, showtimes, and booking data.',
    features: ['Theatre Management', 'Showtime Control', 'Revenue Reports', 'Booking Data'],
  },
  USER: {
    color: '#6c63ff',
    icon: '👤',
    label: 'Standard User',
    description: 'Browse available theatres and manage your bookings.',
    features: ['Browse Theatres', 'Book Tickets', 'View History', 'Profile Settings'],
  },
};

const StatCard = ({ label, value, sub }) => (
  <div className="stat-card">
    <div className="stat-value">{value}</div>
    <div className="stat-label">{label}</div>
    {sub && <div className="stat-sub">{sub}</div>}
  </div>
);

export default function DashboardPage() {
  const { user } = useAuth();
  const [users, setUsers] = useState([]);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
  const config = roleConfig[user?.role] || roleConfig.USER;

  useEffect(() => {
    if (user?.role === 'ADMIN') {
      setLoadingUsers(true);
      authAPI.getAllUsers()
        .then(res => setUsers(res.data))
        .catch(console.error)
        .finally(() => setLoadingUsers(false));
    }
  }, [user]);

  const roleCounts = users.reduce((acc, u) => {
    acc[u.role] = (acc[u.role] || 0) + 1;
    return acc;
  }, {});

  return (
    <div className="dashboard">
      <div className="dashboard-content">
        {/* Welcome Section */}
        <div className="welcome-banner" style={{ '--role-color': config.color }}>
          <div className="welcome-left">
            <div className="role-icon">{config.icon}</div>
            <div>
              <div className="welcome-sub">Welcome back</div>
              <h1 className="welcome-name">{user?.name}</h1>
              <div className="welcome-role">{config.label}</div>
            </div>
          </div>
          <div className="welcome-right">
            <div className="token-info">
              <span className="token-dot" />
              <span>JWT Active</span>
            </div>
          </div>
        </div>

        {/* Tab nav for admin */}
        {user?.role === 'ADMIN' && (
          <div className="tabs">
            {['overview', 'users'].map(tab => (
              <button
                key={tab}
                className={`tab-btn ${activeTab === tab ? 'active' : ''}`}
                onClick={() => setActiveTab(tab)}
              >
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
              </button>
            ))}
          </div>
        )}

        {activeTab === 'overview' && (
          <>
            {/* Stats */}
            <div className="stats-grid">
              <StatCard label="Email" value={user?.email} />
              <StatCard label="Role" value={user?.role} sub={config.label} />
              <StatCard label="Status" value="Active" sub="Authenticated" />
              {user?.role === 'ADMIN' && <StatCard label="Total Users" value={users.length} sub="Registered" />}
            </div>

            {/* Access Permissions */}
            <div className="section">
              <h2 className="section-title">Your Access Permissions</h2>
              <p className="section-desc">{config.description}</p>
              <div className="features-grid">
                {config.features.map(f => (
                  <div className="feature-item" key={f} style={{ '--role-color': config.color }}>
                    <span className="feature-check">✓</span>
                    <span>{f}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* JWT Info */}
            <div className="section">
              <h2 className="section-title">Authentication Details</h2>
              <div className="info-grid">
                <div className="info-item">
                  <span className="info-label">Auth Method</span>
                  <span className="info-value">JWT Bearer Token</span>
                </div>
                <div className="info-item">
                  <span className="info-label">Encryption</span>
                  <span className="info-value">BCrypt + HS256</span>
                </div>
                <div className="info-item">
                  <span className="info-label">Token Expiry</span>
                  <span className="info-value">24 hours</span>
                </div>
                <div className="info-item">
                  <span className="info-label">RBAC Status</span>
                  <span className="info-value success">Enabled</span>
                </div>
              </div>
            </div>
          </>
        )}

        {activeTab === 'users' && user?.role === 'ADMIN' && (
          <div className="section">
            <h2 className="section-title">All Registered Users</h2>
            <div className="role-stats">
              {Object.entries(roleCounts).map(([role, count]) => (
                <div className="role-stat-item" key={role} style={{ '--role-color': roleConfig[role]?.color }}>
                  <span>{roleConfig[role]?.icon} {role}</span>
                  <span className="role-count">{count}</span>
                </div>
              ))}
            </div>
            {loadingUsers ? (
              <div className="loading-state">Loading users...</div>
            ) : (
              <div className="users-table-wrap">
                <table className="users-table">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Role</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((u, i) => (
                      <tr key={u.id}>
                        <td className="td-id">{u.id}</td>
                        <td>{u.name}</td>
                        <td className="td-email">{u.email}</td>
                        <td>
                          <span className="role-pill" style={{ '--role-color': roleConfig[u.role]?.color || '#6c63ff' }}>
                            {roleConfig[u.role]?.icon} {u.role}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {users.length === 0 && <div className="empty-state">No users found</div>}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
