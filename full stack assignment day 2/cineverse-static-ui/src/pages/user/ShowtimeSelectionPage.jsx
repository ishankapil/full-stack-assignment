import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { shows } from '../../data/mockData';
import { useBooking } from '../../context/BookingContext';

export default function ShowtimeSelectionPage() {
  const navigate = useNavigate();
  const { booking, updateBooking } = useBooking();

  const filteredShows = useMemo(() => {
    return shows.filter((show) => {
      const movieMatch = booking.movie ? show.movieId === booking.movie.id : true;
      const theatreMatch = booking.theatre ? show.theatreId === booking.theatre.id : true;
      const screenMatch = booking.screen ? show.screenId === booking.screen.id : true;
      return movieMatch && theatreMatch && screenMatch;
    });
  }, [booking.movie, booking.theatre, booking.screen]);

  const handleSelect = (show) => {
    updateBooking({ show, seats: [] });
    navigate('/booking/seats');
  };

  return (
    <section className="container page-section">
      <div className="section-header">
        <div>
          <p className="eyebrow">Step 4</p>
          <h1>Select Showtime</h1>
          <p className="muted">Screen: {booking.screen?.name || 'Choose a screen'}</p>
        </div>
      </div>
      <div className="select-grid">
        {filteredShows.length ? filteredShows.map((show) => (
          <button key={show.id} className="card option-card" onClick={() => handleSelect(show)}>
            <h3>{show.time}</h3>
            <p>{show.date}</p>
            <p className="muted">Ticket Price: ₹{show.price}</p>
          </button>
        )) : <div className="card"><h3>No show matched</h3><p>Pick another theatre or screen from the previous steps.</p></div>}
      </div>
    </section>
  );
}
