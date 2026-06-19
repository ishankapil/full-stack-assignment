import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { screens } from '../../data/mockData';
import { useBooking } from '../../context/BookingContext';

export default function ScreenSelectionPage() {
  const navigate = useNavigate();
  const { booking, updateBooking } = useBooking();

  const filteredScreens = useMemo(() => {
    if (!booking.theatre) return screens;
    return screens.filter((screen) => screen.theatreId === booking.theatre.id);
  }, [booking.theatre]);

  const handleSelect = (screen) => {
    updateBooking({ screen, show: null, seats: [] });
    navigate('/booking/showtime');
  };

  return (
    <section className="container page-section">
      <div className="section-header">
        <div>
          <p className="eyebrow">Step 3</p>
          <h1>Select Screen / Audi</h1>
          <p className="muted">Theatre: {booking.theatre?.name || 'Choose a theatre'}</p>
        </div>
      </div>
      <div className="select-grid">
        {filteredScreens.map((screen) => (
          <button key={screen.id} className="card option-card" onClick={() => handleSelect(screen)}>
            <h3>{screen.name}</h3>
            <p>{screen.type}</p>
            <p className="muted">Capacity: {screen.capacity} seats</p>
          </button>
        ))}
      </div>
    </section>
  );
}
