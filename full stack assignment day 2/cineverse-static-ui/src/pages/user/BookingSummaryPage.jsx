import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Modal from '../../components/Modal';
import { useBooking } from '../../context/BookingContext';

export default function BookingSummaryPage() {
  const navigate = useNavigate();
  const { booking } = useBooking();
  const [open, setOpen] = useState(false);
  const total = (booking.show?.price || 0) * (booking.seats?.length || 0);

  return (
    <section className="container page-section two-column-layout">
      <div className="card">
        <p className="eyebrow">Step 6</p>
        <h1>Booking Summary</h1>
        <div className="summary-list">
          <div><span>Movie</span><strong>{booking.movie?.title || '-'}</strong></div>
          <div><span>Location</span><strong>{booking.location?.city || '-'}</strong></div>
          <div><span>Theatre</span><strong>{booking.theatre?.name || '-'}</strong></div>
          <div><span>Screen</span><strong>{booking.screen?.name || '-'}</strong></div>
          <div><span>Showtime</span><strong>{booking.show?.time || '-'}</strong></div>
          <div><span>Seats</span><strong>{booking.seats?.join(', ') || '-'}</strong></div>
          <div><span>Total Amount</span><strong>₹{total}</strong></div>
        </div>
      </div>
      <div className="card sticky-card">
        <h3>Mock Payment Action</h3>
        <p className="muted">This assignment uses static UI only, so the final confirmation is handled with a demo modal.</p>
        <button className="btn btn-primary full" onClick={() => setOpen(true)}>Confirm Booking</button>
      </div>

      <Modal open={open} title="Confirm static booking" onClose={() => setOpen(false)}>
        <p>Your mock booking is ready to be confirmed.</p>
        <div className="inline-actions">
          <button className="btn btn-secondary" onClick={() => setOpen(false)}>Cancel</button>
          <button className="btn btn-primary" onClick={() => navigate('/booking/confirmation')}>Proceed</button>
        </div>
      </Modal>
    </section>
  );
}
