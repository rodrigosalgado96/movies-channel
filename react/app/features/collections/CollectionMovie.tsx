import { MovieLink } from '~/features/movie-details/MovieLink'
import { useGetMovieDetailsQuery } from '~/store/tmdbApi'
import styles from './CollectionDetailsPage.module.css'

interface CollectionMovieProps {
  movieId: number
  to: string
  onRemove: () => void
}

/** Each row loads its own movie, so one that fails does not hide the others. */
export function CollectionMovie({ movieId, to, onRemove }: CollectionMovieProps) {
  const { data: movie, isError, refetch } = useGetMovieDetailsQuery(movieId)
  const name = movie?.title ?? `movie ${movieId}`

  return (
    <li className={styles.movie}>
      {movie ? (
        <MovieLink className={styles.link} to={to}>
          {movie.title}
        </MovieLink>
      ) : isError ? (
        <p className={styles.error}>
          Could not load this movie.{' '}
          <button
            type="button"
            className={styles.retry}
            aria-label={`Try again to load ${name}`}
            onClick={() => refetch()}
          >
            Try again
          </button>
        </p>
      ) : (
        <span>Loading…</span>
      )}

      <button
        type="button"
        className={styles.remove}
        aria-label={`Remove ${name} from collection`}
        onClick={onRemove}
      >
        Remove
      </button>
    </li>
  )
}
