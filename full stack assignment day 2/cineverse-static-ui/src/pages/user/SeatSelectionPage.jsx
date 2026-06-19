import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import SeatGrid from '../../components/SeatGrid';
import { occupiedSeats } from '../../data/mockData';
import { useBooking } from '../../context/BookingContext';

export default function SeatSelectionPage() {
  const navigate = useNavigate();
  const { booking, updateBooking } = useBooking();
  const [selectedSeats, setSelectedSeats] = useState(booking.seats || []);

  const toggleSeat = (seatId) => {
    setSelectedSeats((current) =>
      current.includes(seatId) ? current.filter((seat) => seat !== seatId) : [...current, seatId]
    );
  };

  const handleContinue = () => {
    updateBooking({ seats: selectedSeats });
    navigate('/booking/summary');
  };

  return (
    <section className="container page-section two-column-layout">
      <div className="card">
        <p className="eyebrow">Step 5</p>
        <h1>Select Seats</h1>
        <SeatGrid selectedSeats={selectedSeats} occupiedSeats={occupiedSeats} onToggleSeat={toggleSeat} />
      </div>

      <div className="card sticky-card">
        <h3>Current Selection</h3>
        <p><strong>Movie:</strong> {booking.movie?.title || '-'}</p>
        <p><strong>Theatre:</strong> {booking.theatre?.name || '-'}</p>
        <p><strong>Show:</strong> {booking.show?.time || '-'}</p>
        <p><strong>Seats:</strong> {selectedSeats.join(', ') || 'None selected'}</p>
        <p><strong>Total:</strong> ₹{(booking.show?.price || 0) * selectedSeats.length}</p>
        <button className="btn btn-primary full" onClick={handleContinue} disabled={!selectedSeats.length}>
          Continue to Summary
        </button>
      </div>
    </section>
  );
}
