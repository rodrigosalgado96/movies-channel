import { isValidRating } from '~/features/movie-details/rating'
import { guestSessionCookie } from '~/server/session.server'
import { createGuestSession, rateMovie, TmdbError, toErrorResponse } from '~/server/tmdb.server'
import { parseMovieId } from '~/shared/parseMovieId'
import type { Route } from './+types/movie-rating'

/** POST /api/movies/:movieId/rating — `loader` answers GET, `action` answers the other methods. */
export async function action({ request, params }: Route.ActionArgs) {
  if (request.method !== 'POST') return new Response(null, { status: 405 })

  const movieId = parseMovieId(params.movieId)
  const body: unknown = await request.json().catch(() => null)
  const value = body && typeof body === 'object' && 'value' in body ? body.value : null
  if (movieId === null || !isValidRating(value)) {
    return Response.json({ message: 'Invalid rating.' }, { status: 400 })
  }

  try {
    const savedSession: unknown = await guestSessionCookie.parse(request.headers.get('Cookie'))
    if (typeof savedSession === 'string') {
      try {
        await rateMovie(movieId, value, savedSession)
        return Response.json({ success: true })
      } catch (error) {
        // 401 means the session expired on TMDB: fall through and start a new one.
        if (!(error instanceof TmdbError && error.status === 401)) throw error
      }
    }

    const session = await createGuestSession()
    await rateMovie(movieId, value, session.guest_session_id)
    const cookie = await guestSessionCookie.serialize(session.guest_session_id, {
      expires: new Date(session.expires_at),
    })
    return Response.json({ success: true }, { headers: { 'Set-Cookie': cookie } })
  } catch (error) {
    return toErrorResponse(error, 'Failed to save the rating.')
  }
}
