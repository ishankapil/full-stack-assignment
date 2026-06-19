import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import FormInput from '../../components/FormInput';
import { useAuth } from '../../context/AuthContext';

export default function SignupPage() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [form, setForm] = useState({ name: '', email: '', password: '' });

  const handleSubmit = (event) => {
    event.preventDefault();
    login('user', form.name || 'New User');
    navigate('/user/dashboard');
  };

  return (
    <section className="auth-page container narrow">
      <form className="card auth-card" onSubmit={handleSubmit}>
        <p className="eyebrow">Join CineVerse</p>
        <h1>Create Account</h1>
        <div className="form-grid">
          <FormInput
            label="Full Name"
            placeholder="Your name"
            value={form.name}
            onChange={(event) => setForm({ ...form, name: event.target.value })}
          />
          <FormInput
            label="Email"
            type="email"
            placeholder="name@example.com"
            value={form.email}
            onChange={(event) => setForm({ ...form, email: event.target.value })}
          />
          <FormInput
            label="Password"
            type="password"
            placeholder="Create a password"
            value={form.password}
            onChange={(event) => setForm({ ...form, password: event.target.value })}
          />
        </div>
        <button className="btn btn-primary full" type="submit">Create Account</button>
        <p className="muted center">
          Already registered? <Link to="/login">Login</Link>
        </p>
      </form>
    </section>
  );
}
