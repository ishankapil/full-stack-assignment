import DashboardLayout from '../../components/DashboardLayout';
import { bookingHistory, dashboardLinks } from '../../data/mockData';

export default function ViewBookingsPage() {
  return (
    <DashboardLayout title="Theatre Owner" links={dashboardLinks.owner}>
      <section className="card">
        <p className="eyebrow">View Bookings</p>
        <h1>Recent Customer Reservations</h1>
        <div className="list-grid">
          {bookingHistory.map((booking) => (
            <div key={booking.id} className="list-item stacked">
              <div>
                <strong>{booking.id}</strong>
                <p>{booking.movie}</p>
                <p className="muted">{booking.theatre} • {booking.showtime}</p>
              </div>
              <div className="align-right">
                <p>Seats: {booking.seats.join(', ')}</p>
                <span className="badge success">{booking.status}</span>
              </div>
            </div>
          ))}
        </div>
      </section>
    </DashboardLayout>
  );
}
