import { MAX_PAGE, toQuery } from '~/features/movies/moviesQuery'
import { fetchMovies, toErrorResponse } from '~/server/tmdb.server'
import type { Route } from './+types/movies'

/** GET /api/movies?filter=&page= — a route without a component is a plain HTTP endpoint. */
export async function loader({ url }: Route.LoaderArgs) {
  const page = Number(url.searchParams.get('page') ?? 1)
  if (!Number.isInteger(page) || page < 1 || page > MAX_PAGE) {
    return Response.json({ message: 'Invalid page.' }, { status: 400 })
  }

  try {
    return Response.json(await fetchMovies(toQuery(url.searchParams.get('filter') ?? '', page)))
  } catch (error) {
    return toErrorResponse(error, 'Failed to load movies.')
  }
}
