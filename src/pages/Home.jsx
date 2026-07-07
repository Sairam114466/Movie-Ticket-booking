import { useEffect, useMemo, useState } from 'react';
import { getAllMovies, searchMoviesByTitle } from '../api/movies';
import { GENRES } from '../context/AuthContext';
import MovieCard from '../components/MovieCard';
import Loader from '../components/Loader';
import { useToast } from '../context/ToastContext';

export default function Home() {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [genreFilter, setGenreFilter] = useState('All');
  const { notify } = useToast();

  useEffect(() => {
    let ignore = false;
    setLoading(true);
    getAllMovies()
      .then((res) => { if (!ignore) setMovies(res.data || []); })
      .catch((err) => notify(err.message, 'error'))
      .finally(() => { if (!ignore) setLoading(false); });
    return () => { ignore = true; };
  }, [notify]);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!query.trim()) {
      setLoading(true);
      const res = await getAllMovies();
      setMovies(res.data || []);
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const res = await searchMoviesByTitle(query.trim());
      setMovies(res.data || []);
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  const filtered = useMemo(() => {
    if (genreFilter === 'All') return movies;
    return movies.filter((m) => (m.genres || []).includes(genreFilter));
  }, [movies, genreFilter]);

  return (
    <div className="page">
      <section className="hero">
        <div className="hero__lights" aria-hidden="true">
          {Array.from({ length: 24 }).map((_, i) => <span key={i} style={{ animationDelay: `${i * 0.12}s` }} />)}
        </div>
        <div className="hero__content">
          <p className="hero__eyebrow">Tonight&rsquo;s showcase</p>
          <h1 className="hero__title">The house lights are down.<br />Take your seat.</h1>
          <p className="hero__subtitle">
            Browse what&rsquo;s playing, lock in your favourite seats, and let the recommendation
            engine learn what you love, one ticket at a time.
          </p>
          <form className="hero__search" onSubmit={handleSearch}>
            <input
              type="search"
              placeholder="Search a title&hellip; e.g. Interstellar"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <button type="submit" className="btn btn--primary">Search</button>
          </form>
        </div>
      </section>

      <section className="section">
        <div className="section__header">
          <h2>Now Showing</h2>
          <div className="genre-filter">
            <button
              className={genreFilter === 'All' ? 'chip chip--active' : 'chip'}
              onClick={() => setGenreFilter('All')}
            >
              All
            </button>
            {GENRES.map((g) => (
              <button
                key={g}
                className={genreFilter === g ? 'chip chip--active' : 'chip'}
                onClick={() => setGenreFilter(g)}
              >
                {g}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <Loader label="Rolling the film" />
        ) : filtered.length === 0 ? (
          <p className="empty-state">No movies match that search yet &mdash; try another title or genre.</p>
        ) : (
          <div className="movie-grid">
            {filtered.map((movie) => (
              <MovieCard key={movie.id} movie={movie} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
