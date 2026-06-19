import { Link } from 'react-router-dom';

export default function MovieCard({ movie }) {
  return (
    <article className="movie-card card">
      <img src={movie.poster} alt={movie.title} className="movie-poster" />
      <div className="movie-content">
        <div className="space-between">
          <h3>{movie.title}</h3>
          <span className="badge">⭐ {movie.rating}</span>
        </div>
        <p className="muted">{movie.genre} • {movie.duration}</p>
        <p>{movie.description}</p>
        <div className="movie-footer">
          <div className="format-list">
            {movie.format.map((item) => (
              <span key={item} className="badge subtle">{item}</span>
            ))}
          </div>
          <Link className="btn btn-primary" to={`/movies/${movie.id}`}>View Details</Link>
        </div>
      </div>
    </article>
  );
}
