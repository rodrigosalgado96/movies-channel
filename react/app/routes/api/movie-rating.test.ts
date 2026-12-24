// @vitest-environment node
import { http, HttpResponse } from 'msw'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { guestSessionCookie } from '~/server/session.server'
import { server } from '~test/server'
import { action } from './movie-rating'

const TMDB = 'https://api.themoviedb.org/3'

/** Fakes TMDB. Only the sessions in `validSessions` can rate. */
function mockTmdb(validSessions: string[]) {
  const calls: string[] = []
  server.use(
    http.get(`${TMDB}/authentication/guest_session/new`, () => {
      calls.push('new session')
      return HttpResponse.json({
        guest_session_id: 'fresh',
        expires_at: '2099-01-02 03:04:05 UTC',
      })
    }),
    http.post(`${TMDB}/movie/7/rating`, async ({ request }) => {
      const session = new URL(request.url).searchParams.get('guest_session_id') ?? ''
      calls.push(`rate ${JSON.stringify(await request.json())} as ${session}`)
      return HttpResponse.json({}, { status: validSessions.includes(session) ? 201 : 401 })
    }),
  )
  return calls
}

async function post(body: unknown, session?: string, movieId = '7') {
  const headers = new Headers({ 'Content-Type': 'application/json' })
  if (session) headers.set('Cookie', await guestSessionCookie.serialize(session))
  const request = new Request('http://localhost/api/movies/7/rating', {
    method: 'POST',
    headers,
    body: JSON.stringify(body),
  })
  return action({ request, params: { movieId } } as Parameters<typeof action>[0])
}

describe('POST /api/movies/:movieId/rating', () => {
  beforeEach(() => {
    vi.stubEnv('TMDB_API_KEY', 'test-key')
    vi.stubEnv('TMDB_API_URL', undefined)
    vi.spyOn(console, 'error').mockImplementation(() => {})
  })
  afterEach(() => {
    vi.unstubAllEnvs()
    vi.restoreAllMocks()
  })

  it('creates a guest session on the first rating and saves it in an httpOnly cookie', async () => {
    const calls = mockTmdb(['fresh'])
    const response = await post({ value: 8.5 })

    expect(response.status).toBe(200)
    expect(calls).toEqual(['new session', 'rate {"value":8.5} as fresh'])
    const cookie = response.headers.get('Set-Cookie') ?? ''
    expect(await guestSessionCookie.parse(cookie)).toBe('fresh')
    expect(cookie).toContain('HttpOnly')
    expect(cookie).toContain('Expires=Fri, 02 Jan 2099 03:04:05 GMT')
  })

  it('reuses the saved session', async () => {
    const calls = mockTmdb(['saved'])
    const response = await post({ value: 5 }, 'saved')
    expect(response.status).toBe(200)
    expect(calls).toEqual(['rate {"value":5} as saved'])
  })

  it('renews an expired session', async () => {
    const calls = mockTmdb(['fresh'])
    const response = await post({ value: 5 }, 'expired')
    expect(response.status).toBe(200)
    expect(calls).toEqual([
      'rate {"value":5} as expired',
      'new session',
      'rate {"value":5} as fresh',
    ])
  })

  it.each([0, 10.5, 7.3, '8', null])('rejects the rating %j without calling TMDB', async (value) => {
    const calls = mockTmdb([])
    expect((await post({ value })).status).toBe(400)
    expect(calls).toEqual([])
  })

  it('answers 502 when TMDB keeps refusing', async () => {
    mockTmdb([])
    expect((await post({ value: 5 })).status).toBe(502)
  })
})
