import { Outlet } from 'react-router'
import { MoviesPage } from '~/features/movies/MoviesPage'
import { toQuery } from '~/features/movies/moviesQuery'
import { selectQuery } from '~/features/movies/moviesSlice'
import { fetchMovies } from '~/server/tmdb.server'
import { getStore, type CacheSeed } from '~/store/store'
import { tmdbApi } from '~/store/tmdbApi'

/** First visit: runs on the server, and root.tsx puts the seeds into the store. */
export async function loader(): Promise<{ seeds: CacheSeed[] }> {
  const query = toQuery('', 1)
  try {
    const movies = await fetchMovies(query)
    return { seeds: [{ endpointName: 'getMovies', arg: query, value: movies }] }
  } catch (error) {
    // Still render the page: the browser will try again and show the error if it persists.
    console.error(error)
    return { seeds: [] }
  }
}

/** Later navigations: runs in the browser and waits for the store, like an Angular resolver. */
export async function clientLoader() {
  const store = getStore()
  const request = store.dispatch(
    tmdbApi.endpoints.getMovies.initiate(selectQuery(store.getState())),
  )
  await request
  request.unsubscribe()
  return null
}

export default function MoviesRoute() {
  return (
    <>
      <MoviesPage />
      <Outlet />
    </>
  )
}
