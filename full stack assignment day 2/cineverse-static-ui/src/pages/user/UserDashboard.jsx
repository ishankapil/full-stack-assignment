import { Link } from 'react-router-dom';
import DashboardLayout from '../../components/DashboardLayout';
import StatCards from '../../components/StatCards';
import { dashboardLinks, movies } from '../../data/mockData';

export default function UserDashboard() {
  const stats = [
    { label: 'Now Showing', value: movies.length },
    { label: 'Upcoming Bookings', value: 2 },
    { label: 'Preferred City', value: 'Bengaluru' },
    { label: 'Reward Points', value: 480 },
  ];

  return (
    <DashboardLayout title="Customer Panel" links={dashboardLinks.user}>
      <section className="hero card gradient-card">
        <div>
          <p className="eyebrow">User Dashboard</p>
          <h1>Book your next movie in minutes</h1>
          <p>Explore movies, select your favourite theatre, choose seats, and confirm bookings through a smooth static flow.</p>
          <div className="inline-actions">
            <Link className="btn btn-primary" to="/movies">Browse Movies</Link>
            <Link className="btn btn-secondary" to="/user/bookings">Booking History</Link>
          </div>
        </div>
      </section>

      <StatCards items={stats} />

      <section className="card">
        <h2>Booking Flow Covered</h2>
        <div className="step-grid">
          {['Login', 'Dashboard', 'Movie', 'Theatre', 'Showtime', 'Seat', 'Summary', 'Confirmation'].map((step) => (
            <div key={step} className="step-card">{step}</div>
          ))}
        </div>
      </section>
    </DashboardLayout>
  );
}
