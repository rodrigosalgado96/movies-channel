import { formatInteger, formatRating, formatUsd } from '~/shared/format'
import type { MovieDetails } from '~/shared/movies.types'
import styles from './MovieDetailsContent.module.css'
import { RatingForm } from './RatingForm'

const EMPTY = '—'

export function MovieDetailsContent({ movie }: { movie: MovieDetails }) {
  const languages = movie.spoken_languages.map((language) => language.english_name).join(', ')

  return (
    <div className={styles.content}>
      {movie.poster_path ? (
        <img
          className={styles.poster}
          src={`https://image.tmdb.org/t/p/w500${movie.poster_path}`}
          alt={`${movie.title} poster`}
          width="500"
          height="750"
        />
      ) : (
        <div className={styles.poster} />
      )}

      <div className={styles.details}>
        <h3 className={styles.title}>{movie.title}</h3>
        <p className={styles.overview}>{movie.overview}</p>

        <dl className={styles.stats}>
          <dt>Release date</dt>
          <dd>{movie.release_date || EMPTY}</dd>

          <dt>Budget</dt>
          <dd>{formatUsd(movie.budget)}</dd>

          <dt>Revenue</dt>
          <dd>{formatUsd(movie.revenue)}</dd>

          <dt>Average rating</dt>
          <dd>{formatRating(movie.vote_average)}</dd>

          <dt>Votes</dt>
          <dd>{formatInteger(movie.vote_count)}</dd>

          <dt>Spoken languages</dt>
          <dd>{languages || EMPTY}</dd>
        </dl>

        <RatingForm movieId={movie.id} />
      </div>
    </div>
  )
}
