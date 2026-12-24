import { fetchMovieDetails, toErrorResponse } from '~/server/tmdb.server'
import { parseMovieId } from '~/shared/parseMovieId'
import type { Route } from './+types/movie-details'

/** GET /api/movies/:movieId */
export async function loader({ params }: Route.LoaderArgs) {
  const movieId = parseMovieId(params.movieId)
  if (movieId === null) return Response.json({ message: 'Invalid movie id.' }, { status: 400 })

  try {
    return Response.json(await fetchMovieDetails(movieId))
  } catch (error) {
    return toErrorResponse(error, 'Failed to load movie details.')
  }
}
