// @vitest-environment node
import { http, HttpResponse } from 'msw'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { makeMoviesResponse } from '~test/movies'
import { server } from '~test/server'
import { fetchMovies } from './tmdb.server'

const TMDB = 'https://api.themoviedb.org/3'

describe('fetchMovies', () => {
  beforeEach(() => {
    vi.stubEnv('TMDB_API_KEY', 'test-key')
    vi.stubEnv('TMDB_API_URL', undefined)
  })
  afterEach(() => vi.unstubAllEnvs())

  it('requests popular movies with the key and caps the pages at 500', async () => {
    let params = new URLSearchParams()
    server.use(
      http.get(`${TMDB}/movie/popular`, ({ request }) => {
        params = new URL(request.url).searchParams
        return HttpResponse.json(makeMoviesResponse({ total_pages: 1001 }))
      }),
    )

    const response = await fetchMovies({ filter: '', page: 2 })

    expect(Object.fromEntries(params)).toEqual({
      api_key: 'test-key',
      language: 'en-US',
      page: '2',
    })
    expect(response.total_pages).toBe(500)
  })

  it('searches without adult content', async () => {
    let params = new URLSearchParams()
    server.use(
      http.get(`${TMDB}/search/movie`, ({ request }) => {
        params = new URL(request.url).searchParams
        return HttpResponse.json(makeMoviesResponse())
      }),
    )

    await fetchMovies({ filter: 'star wars', page: 1 })

    expect(params.get('query')).toBe('star wars')
    expect(params.get('include_adult')).toBe('false')
  })

  it('reports a TMDB failure without leaking the key', async () => {
    server.use(http.get(`${TMDB}/movie/popular`, () => new HttpResponse(null, { status: 401 })))
    const error: unknown = await fetchMovies({ filter: '', page: 1 }).catch((e: unknown) => e)
    expect(error).toMatchObject({ status: 401 })
    expect(String(error)).not.toContain('test-key')
  })

  it('explains a missing key', async () => {
    vi.stubEnv('TMDB_API_KEY', '')
    await expect(fetchMovies({ filter: '', page: 1 })).rejects.toThrow('TMDB_API_KEY is not set')
  })
})
