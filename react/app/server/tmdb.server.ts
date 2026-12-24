import { MAX_PAGE, type MoviesQuery } from '~/features/movies/moviesQuery'
import type { MovieDetails, MoviesResponse } from '~/shared/movies.types'

// The `.server.ts` suffix makes the build fail if browser code imports this file.

const DEFAULT_API_URL = 'https://api.themoviedb.org/3'
const TIMEOUT_MS = 10_000

export class TmdbError extends Error {
  readonly status: number

  constructor(message: string, status: number) {
    super(message)
    this.name = 'TmdbError'
    this.status = status
  }
}

async function tmdbFetch<T>(
  path: string,
  params: Record<string, string>,
  init?: RequestInit,
): Promise<T> {
  const apiKey = process.env.TMDB_API_KEY
  if (!apiKey) throw new TmdbError('TMDB_API_KEY is not set. See .env.example.', 500)

  const search = new URLSearchParams({ ...params, api_key: apiKey })
  const response = await fetch(`${process.env.TMDB_API_URL ?? DEFAULT_API_URL}${path}?${search}`, {
    ...init,
    signal: AbortSignal.timeout(TIMEOUT_MS),
  })
  // Never put the URL in the message: it contains the key.
  if (!response.ok) {
    throw new TmdbError(`TMDB answered ${response.status} for ${path}`, response.status)
  }
  return (await response.json()) as T
}

export async function fetchMovies({ filter, page }: MoviesQuery): Promise<MoviesResponse> {
  const response = filter
    ? await tmdbFetch<MoviesResponse>('/search/movie', {
        query: filter,
        include_adult: 'false',
        page: String(page),
      })
    : await tmdbFetch<MoviesResponse>('/movie/popular', { language: 'en-US', page: String(page) })

  return { ...response, total_pages: Math.min(response.total_pages, MAX_PAGE) }
}

export function fetchMovieDetails(movieId: number): Promise<MovieDetails> {
  return tmdbFetch(`/movie/${movieId}`, { language: 'en-US' })
}

interface GuestSession {
  guest_session_id: string
  /** Such as "2026-12-24 20:10:06 UTC". */
  expires_at: string
}

export function createGuestSession(): Promise<GuestSession> {
  return tmdbFetch('/authentication/guest_session/new', {})
}

export async function rateMovie(movieId: number, value: number, sessionId: string): Promise<void> {
  await tmdbFetch(
    `/movie/${movieId}/rating`,
    { guest_session_id: sessionId },
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ value }),
    },
  )
}

/** Logs the real cause and tells the browser only what it needs to know. */
export function toErrorResponse(error: unknown, message: string): Response {
  console.error(error)
  const isNotFound = error instanceof TmdbError && error.status === 404
  return Response.json({ message }, { status: isNotFound ? 404 : 502 })
}
