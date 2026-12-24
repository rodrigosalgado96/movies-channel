import { data } from 'react-router'
import { MovieDetailsModal } from '~/features/movie-details/MovieDetailsModal'
import { fetchMovieDetails, TmdbError } from '~/server/tmdb.server'
import { parseMovieId } from '~/shared/parseMovieId'
import { getStore, type CacheSeed } from '~/store/store'
import { tmdbApi } from '~/store/tmdbApi'
import type { Route } from './+types/movie-details'

// Used by two routes: over the movies list and over a collection (see routes.ts).

export function meta({ loaderData }: Route.MetaArgs) {
  return [{ title: `${loaderData?.title ?? 'Movie Details'} | MoviesChannel` }]
}

export async function loader({ params }: Route.LoaderArgs) {
  const movieId = parseMovieId(params.movieId)
  const noSeeds: CacheSeed[] = []
  if (movieId === null) return data({ seeds: noSeeds, title: null }, { status: 404 })

  try {
    const movie = await fetchMovieDetails(movieId)
    const seeds: CacheSeed[] = [{ endpointName: 'getMovieDetails', arg: movieId, value: movie }]
    return data({ seeds, title: movie.title })
  } catch (error) {
    console.error(error)
    const isNotFound = error instanceof TmdbError && error.status === 404
    return data({ seeds: noSeeds, title: null }, { status: isNotFound ? 404 : 200 })
  }
}

export async function clientLoader({ params }: Route.ClientLoaderArgs) {
  const movieId = parseMovieId(params.movieId)
  if (movieId === null) return { title: null }

  const request = getStore().dispatch(tmdbApi.endpoints.getMovieDetails.initiate(movieId))
  const { data: movie } = await request
  request.unsubscribe()
  return { title: movie?.title ?? null }
}

export default function MovieDetailsRoute({ params }: Route.ComponentProps) {
  return <MovieDetailsModal movieId={parseMovieId(params.movieId)} />
}
