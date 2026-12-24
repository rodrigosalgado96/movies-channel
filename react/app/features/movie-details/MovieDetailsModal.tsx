import { skipToken } from '@reduxjs/toolkit/query/react'
import { useId } from 'react'
import { Modal } from '~/shared/Modal'
import { useGetMovieDetailsQuery } from '~/store/tmdbApi'
import { MovieDetailsContent } from './MovieDetailsContent'
import styles from './MovieDetailsModal.module.css'
import { useCloseToParent } from './useCloseToParent'

interface MovieDetailsModalProps {
  /** null when the URL does not hold a valid id. */
  movieId: number | null
}

export function MovieDetailsModal({ movieId }: MovieDetailsModalProps) {
  const titleId = useId()
  const close = useCloseToParent()
  // `skipToken` keeps the hook from sending a request that is bound to fail.
  const { currentData: movie, isError } = useGetMovieDetailsQuery(movieId ?? skipToken)

  return (
    <Modal labelledBy={titleId} onClose={close} className={styles.dialog}>
      <header className={styles.header}>
        <h2 id={titleId}>Movie Details</h2>
        <button
          type="button"
          className={styles.closeButton}
          aria-label="Close dialog"
          onClick={close}
        >
          Close
        </button>
      </header>

      <div className={styles.body}>
        {movie ? (
          <MovieDetailsContent key={movie.id} movie={movie} />
        ) : isError || movieId === null ? (
          <p className={styles.error} role="alert">
            Failed to load movie details.
          </p>
        ) : (
          <p>Loading…</p>
        )}
      </div>
    </Modal>
  )
}
