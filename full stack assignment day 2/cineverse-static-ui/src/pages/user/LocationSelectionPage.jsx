import { useNavigate } from 'react-router-dom';
import { locations } from '../../data/mockData';
import { useBooking } from '../../context/BookingContext';

export default function LocationSelectionPage() {
  const navigate = useNavigate();
  const { booking, updateBooking } = useBooking();

  const handleSelect = (location) => {
    updateBooking({ location, theatre: null, screen: null, show: null, seats: [] });
    navigate('/booking/theatre');
  };

  return (
    <section className="container page-section">
      <div className="section-header">
        <div>
          <p className="eyebrow">Step 1</p>
          <h1>Select Location</h1>
          <p className="muted">Selected Movie: {booking.movie?.title || 'Choose from the catalog first'}</p>
        </div>
      </div>
      <div className="select-grid">
        {locations.map((location) => (
          <button key={location.id} className="card option-card" onClick={() => handleSelect(location)}>
            <h3>{location.city}</h3>
            <p>{location.state}</p>
          </button>
        ))}
      </div>
    </section>
  );
}
