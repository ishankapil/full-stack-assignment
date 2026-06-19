import { useMemo } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { movies } from '../../data/mockData';
import { useBooking } from '../../context/BookingContext';

export default function MovieDetailsPage() {
  const { movieId } = useParams();
  const navigate = useNavigate();
  const { updateBooking } = useBooking();

  const movie = useMemo(() => movies.find((item) => String(item.id) === movieId) || movies[0], [movieId]);

  const handleContinue = () => {
    updateBooking({ movie, theatre: null, screen: null, show: null, seats: [] });
    navigate('/booking/location');
  };

  return (
    <section className="container page-section">
      <div className="details-banner card" style={{ backgroundImage: `linear-gradient(rgba(8,15,43,0.82), rgba(8,15,43,0.92)), url(${movie.banner})` }}>
        <div className="details-content">
          <p className="eyebrow">Movie Details</p>
          <h1>{movie.title}</h1>
          <p>{movie.description}</p>
          <div className="format-list">
            <span className="badge">⭐ {movie.rating}</span>
            <span className="badge subtle">{movie.genre}</span>
            <span className="badge subtle">{movie.duration}</span>
            <span className="badge subtle">{movie.language}</span>
          </div>
          <div className="inline-actions">
            <button className="btn btn-primary" onClick={handleContinue}>Book Now</button>
            <Link className="btn btn-secondary" to="/movies">Back to Catalog</Link>
          </div>
        </div>
      </div>
    </section>
  );
}
