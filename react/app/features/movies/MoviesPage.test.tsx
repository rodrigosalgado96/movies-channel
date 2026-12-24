import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { Provider } from 'react-redux'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'
import { makeStore, type CacheSeed } from '~/store/store'
import { findA11yViolations } from '~test/axe'
import { makeMovie, makeMoviesResponse } from '~test/movies'
import { server } from '~test/server'
import { MoviesPage } from './MoviesPage'

/** Fakes /api/movies and records the query string of each call. */
function mockMovies(respond: (params: URLSearchParams) => Response) {
  const calls: string[] = []
  server.use(
    http.get('*/api/movies', ({ request }) => {
      const { searchParams } = new URL(request.url)
      calls.push(searchParams.toString())
      return respond(searchParams)
    }),
  )
  return calls
}

function renderPage(seeds?: CacheSeed[]) {
  return render(
    <Provider store={makeStore(seeds)}>
      <MemoryRouter>
        <MoviesPage />
      </MemoryRouter>
    </Provider>,
  )
}

describe('MoviesPage', () => {
  it('renders the movies seeded by the server without calling the API', async () => {
    const calls = mockMovies(() => HttpResponse.json(makeMoviesResponse()))
    const { container } = renderPage([
      { endpointName: 'getMovies', arg: { filter: '', page: 1 }, value: makeMoviesResponse() },
    ])

    const link = screen.getByRole('link', { name: /Dune\s*Average rating\s*7\.8/ })
    expect(link).toHaveAttribute('href', '/1')
    expect(container.querySelector('img')).toHaveAttribute(
      'src',
      'https://image.tmdb.org/t/p/w342/dune.jpg',
    )
    expect(await findA11yViolations(container)).toEqual([])
    expect(calls).toEqual([])
  })

  it('shows a fallback when there is no poster', async () => {
    mockMovies(() =>
      HttpResponse.json(makeMoviesResponse({ results: [makeMovie({ poster_path: null })] })),
    )
    renderPage()
    expect(await screen.findByTestId('poster-fallback')).toBeInTheDocument()
  })

  it('searches once after typing, keeping the spaces', async () => {
    const calls = mockMovies(() => HttpResponse.json(makeMoviesResponse()))
    renderPage()
    await screen.findByRole('list', { name: 'Movies list' })

    await userEvent.type(screen.getByRole('searchbox', { name: 'Search movies' }), 'star wars')

    await waitFor(() => expect(calls).toHaveLength(2))
    expect(calls).toEqual(['page=1', 'filter=star+wars&page=1'])
  })

  it('changes page and serves a visited page from the cache', async () => {
    const calls = mockMovies((params) =>
      HttpResponse.json(
        makeMoviesResponse({ results: [makeMovie({ title: `Movie ${params.get('page')}` })] }),
      ),
    )
    renderPage()
    await screen.findByText('Movie 1')
    expect(screen.getByRole('button', { name: 'Previous page' })).toBeDisabled()

    await userEvent.click(screen.getByRole('button', { name: 'Next page' }))
    await screen.findByText('Movie 2')
    expect(screen.getByText('Page 2 of 3')).toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: 'Previous page' }))
    await screen.findByText('Movie 1')
    expect(calls).toEqual(['page=1', 'page=2'])
  })

  it('selects a movie', async () => {
    mockMovies(() => HttpResponse.json(makeMoviesResponse()))
    renderPage()
    const checkbox = await screen.findByRole('checkbox', { name: 'Select Dune' })
    await userEvent.click(checkbox)
    expect(checkbox).toBeChecked()
  })

  it('shows an empty message when nothing is found', async () => {
    mockMovies(() => HttpResponse.json(makeMoviesResponse({ results: [], total_pages: 0 })))
    renderPage()
    expect(await screen.findByText('No movies found.')).toBeInTheDocument()
  })

  it('shows an error and recovers with "Try again"', async () => {
    let failing = true
    mockMovies(() =>
      failing
        ? HttpResponse.json({ message: 'nope' }, { status: 502 })
        : HttpResponse.json(makeMoviesResponse()),
    )
    renderPage()
    expect(await screen.findByRole('alert')).toHaveTextContent('Failed to load movies.')

    failing = false
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }))
    expect(await screen.findByText('Dune')).toBeInTheDocument()
  })
})
