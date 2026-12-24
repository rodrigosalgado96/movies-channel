import { useId, useState, type SubmitEvent } from 'react'
import { formatRating } from '~/shared/format'
import { useRateMovieMutation } from '~/store/tmdbApi'
import { MAX_RATING, MIN_RATING, RATING_STEP } from './rating'
import styles from './RatingForm.module.css'

export function RatingForm({ movieId }: { movieId: number }) {
  const id = useId()
  const [rating, setRating] = useState(5)
  const [rateMovie, { isLoading, isSuccess, isError, originalArgs }] = useRateMovieMutation()

  function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!isLoading) void rateMovie({ movieId, value: rating })
  }

  return (
    <form className={styles.form} onSubmit={submit}>
      <label htmlFor={id}>Your rating</label>
      <div className={styles.row}>
        <input
          id={id}
          type="range"
          min={MIN_RATING}
          max={MAX_RATING}
          step={RATING_STEP}
          value={rating}
          onChange={(event) => setRating(event.target.valueAsNumber)}
          aria-describedby={`${id}-help`}
        />
        <output className={styles.value} htmlFor={id}>
          {formatRating(rating)}
        </output>
      </div>
      <p id={`${id}-help`} className={styles.help}>
        Select a value from {MIN_RATING} to {MAX_RATING}.
      </p>

      <div className={styles.actions}>
        <button type="submit" className={styles.submit}>
          {isLoading ? 'Submitting…' : 'Submit rating'}
        </button>
        {/* `originalArgs` is what was sent, even if the slider moved afterwards. */}
        {isSuccess && originalArgs && (
          <p className={styles.success} role="status">
            Thanks! Your rating: {formatRating(originalArgs.value)}
          </p>
        )}
        {isError && (
          <p className={styles.error} role="alert">
            Could not save your rating. Please try again.
          </p>
        )}
      </div>
    </form>
  )
}
