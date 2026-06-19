import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import FormInput from '../../components/FormInput';
import { useAuth } from '../../context/AuthContext';

const roleRoutes = {
  user: '/user/dashboard',
  owner: '/owner/dashboard',
  admin: '/admin/dashboard',
};

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();
  const [form, setForm] = useState({ email: '', password: '' });

  const handleLogin = (role = 'user') => {
    login(role, role === 'user' ? 'Movie Lover' : role === 'owner' ? 'Theatre Owner' : 'Platform Admin');
    navigate(location.state?.from || roleRoutes[role]);
  };

  return (
    <section className="auth-page container narrow">
      <div className="card auth-card">
        <p className="eyebrow">Welcome back</p>
        <h1>Login to CineVerse</h1>
        <p className="muted">Static frontend demo with conceptual protected routes and role-based entry.</p>

        <div className="form-grid">
          <FormInput
            label="Email"
            type="email"
            placeholder="user@cineverse.dev"
            value={form.email}
            onChange={(event) => setForm({ ...form, email: event.target.value })}
          />
          <FormInput
            label="Password"
            type="password"
            placeholder="••••••••"
            value={form.password}
            onChange={(event) => setForm({ ...form, password: event.target.value })}
          />
        </div>

        <button className="btn btn-primary full" onClick={() => handleLogin('user')}>
          Login as Customer
        </button>

        <div className="demo-role-grid">
          <button className="btn btn-secondary" onClick={() => handleLogin('owner')}>Demo Owner</button>
          <button className="btn btn-secondary" onClick={() => handleLogin('admin')}>Demo Admin</button>
        </div>

        <p className="muted center">
          No account yet? <Link to="/signup">Create one</Link>
        </p>
      </div>
    </section>
  );
}
