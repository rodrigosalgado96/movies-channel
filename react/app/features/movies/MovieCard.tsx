import { MovieLink } from '~/features/movie-details/MovieLink'
import { formatRating } from '~/shared/format'
import type { Movie } from '~/shared/movies.types'
import styles from './MovieCard.module.css'

interface MovieCardProps {
  movie: Movie
  selected: boolean
  onToggle: () => void
}

export function MovieCard({ movie, selected, onToggle }: MovieCardProps) {
  return (
    <article className={styles.card}>
      <MovieLink className={styles.link} to={`/${movie.id}`}>
        {movie.poster_path ? (
          <img
            className={styles.poster}
            src={`https://image.tmdb.org/t/p/w342${movie.poster_path}`}
            alt=""
            width="342"
            height="513"
            loading="lazy"
            decoding="async"
          />
        ) : (
          <div className={styles.poster} data-testid="poster-fallback" />
        )}
        <div className={styles.meta}>
          <h2 className={styles.title}>{movie.title}</h2>
          <p className={styles.rating}>
            <span className="sr-only">Average rating</span>{' '}
            {formatRating(movie.vote_average)}
          </p>
        </div>
      </MovieLink>

      {/* Outside the link: interactive elements must not be nested. */}
      <label className={styles.select}>
        <input
          type="checkbox"
          aria-label={`Select ${movie.title}`}
          checked={selected}
          onChange={onToggle}
        />
        <span aria-hidden="true">✓</span>
      </label>
    </article>
  )
}
