import { AddToCollection } from '~/features/collections/AddToCollection'
import { useAppDispatch, useAppSelector } from '~/store/hooks'
import { useGetMoviesQuery } from '~/store/tmdbApi'
import { MovieCard } from './MovieCard'
import styles from './MoviesPage.module.css'
import { pageChanged, selectionToggled, selectQuery, selectSelectedIds } from './moviesSlice'
import { Pagination } from './Pagination'
import { SearchBox } from './SearchBox'

export function MoviesPage() {
  const dispatch = useAppDispatch()
  const query = useAppSelector(selectQuery)
  const selectedIds = useAppSelector(selectSelectedIds)
  // While a new query loads, `data` keeps the previous result, so the list does not flash.
  const { data, isError, isFetching, refetch } = useGetMoviesQuery(query)

  return (
    <>
      <h1 className="sr-only">Movies</h1>

      <div className={styles.controls}>
        <SearchBox />
        <div className={styles.actions}>
          <Pagination
            page={query.page}
            totalPages={data?.total_pages ?? 1}
            onPageChange={(page) => dispatch(pageChanged(page))}
          />
          <AddToCollection />
        </div>
      </div>

      {isError ? (
        <div className={styles.message} role="alert">
          <p>Failed to load movies.</p>
          <button type="button" className={styles.retry} onClick={() => refetch()}>
            Try again
          </button>
        </div>
      ) : !data ? (
        <p className={styles.message}>Loading…</p>
      ) : data.results.length === 0 ? (
        <p className={styles.message} role="status">
          No movies found.
        </p>
      ) : (
        <ul className={styles.list} aria-label="Movies list" aria-busy={isFetching}>
          {data.results.map((movie) => (
            <li key={movie.id}>
              <MovieCard
                movie={movie}
                selected={selectedIds.includes(movie.id)}
                onToggle={() => dispatch(selectionToggled(movie.id))}
              />
            </li>
          ))}
        </ul>
      )}
    </>
  )
}
