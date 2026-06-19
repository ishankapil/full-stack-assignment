import { useState } from 'react';
import DashboardLayout from '../../components/DashboardLayout';
import FormInput from '../../components/FormInput';
import { dashboardLinks, movies } from '../../data/mockData';

export default function MovieFormPage() {
  const [form, setForm] = useState({ title: '', genre: '', duration: '', rating: '' });

  return (
    <DashboardLayout title="Theatre Owner" links={dashboardLinks.owner}>
      <section className="card">
        <p className="eyebrow">Add / Edit Movie</p>
        <h1>Movie Management</h1>
        <div className="form-grid two-columns">
          <FormInput label="Movie Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          <FormInput label="Genre" value={form.genre} onChange={(e) => setForm({ ...form, genre: e.target.value })} />
          <FormInput label="Duration" value={form.duration} onChange={(e) => setForm({ ...form, duration: e.target.value })} />
          <FormInput label="Rating" value={form.rating} onChange={(e) => setForm({ ...form, rating: e.target.value })} />
        </div>
        <button className="btn btn-primary">Save Movie</button>
      </section>

      <section className="card">
        <h2>Existing Titles</h2>
        <div className="list-grid">
          {movies.map((movie) => (
            <div key={movie.id} className="list-item">
              <div>
                <strong>{movie.title}</strong>
                <p className="muted">{movie.genre}</p>
              </div>
              <button className="btn btn-secondary">Edit</button>
            </div>
          ))}
        </div>
      </section>
    </DashboardLayout>
  );
}
