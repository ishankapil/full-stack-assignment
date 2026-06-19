import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { theatres } from '../../data/mockData';
import { useBooking } from '../../context/BookingContext';

export default function TheatreSelectionPage() {
  const navigate = useNavigate();
  const { booking, updateBooking } = useBooking();

  const filteredTheatres = useMemo(() => {
    if (!booking.location) return theatres;
    return theatres.filter((theatre) => theatre.locationId === booking.location.id);
  }, [booking.location]);

  const handleSelect = (theatre) => {
    updateBooking({ theatre, screen: null, show: null, seats: [] });
    navigate('/booking/screen');
  };

  return (
    <section className="container page-section">
      <div className="section-header">
        <div>
          <p className="eyebrow">Step 2</p>
          <h1>Select Theatre</h1>
          <p className="muted">Location: {booking.location?.city || 'All cities'}</p>
        </div>
      </div>
      <div className="select-grid">
        {filteredTheatres.map((theatre) => (
          <button key={theatre.id} className="card option-card" onClick={() => handleSelect(theatre)}>
            <div className="space-between">
              <h3>{theatre.name}</h3>
              <span className="badge subtle">{theatre.status}</span>
            </div>
            <p>{theatre.owner}</p>
            <p className="muted">{theatre.screens.length} screens available</p>
          </button>
        ))}
      </div>
    </section>
  );
}
