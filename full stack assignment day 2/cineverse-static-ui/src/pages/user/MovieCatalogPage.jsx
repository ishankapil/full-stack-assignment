import MovieCard from '../../components/MovieCard';
import { movies } from '../../data/mockData';

export default function MovieCatalogPage() {
  return (
    <section className="container page-section">
      <div className="section-header">
        <div>
          <p className="eyebrow">Movie Catalog</p>
          <h1>Now Showing at CineVerse</h1>
        </div>
        <span className="badge">{movies.length} Movies</span>
      </div>
      <div className="movie-grid">
        {movies.map((movie) => (
          <MovieCard key={movie.id} movie={movie} />
        ))}
      </div>
    </section>
  );
}
