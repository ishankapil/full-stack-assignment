import { Link } from 'react-router-dom';
import { useBooking } from '../../context/BookingContext';

export default function BookingConfirmationPage() {
  const { booking, clearBooking } = useBooking();
  const bookingId = `CV-${(booking.show?.id || 0) + 1200}`;

  return (
    <section className="container page-section narrow">
      <div className="card confirmation-card center">
        <div className="confirmation-icon">✓</div>
        <p className="eyebrow">Booking Confirmed</p>
        <h1>Your seats are reserved</h1>
        <p className="muted">Booking ID: {bookingId}</p>
        <p>{booking.movie?.title} • {booking.theatre?.name} • {booking.seats?.join(', ')}</p>
        <div className="inline-actions center-actions">
          <Link className="btn btn-primary" to="/user/bookings">View Booking History</Link>
          <Link className="btn btn-secondary" to="/movies" onClick={clearBooking}>Book Another Movie</Link>
        </div>
      </div>
    </section>
  );
}
