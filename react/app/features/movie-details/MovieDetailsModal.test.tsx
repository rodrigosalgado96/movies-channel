import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { Provider } from 'react-redux'
import { createMemoryRouter, Outlet, RouterProvider } from 'react-router'
import { describe, expect, it } from 'vitest'
import type { MovieDetails } from '~/shared/movies.types'
import { makeStore } from '~/store/store'
import { findA11yViolations } from '~test/axe'
import { makeMovieDetails } from '~test/movies'
import { server } from '~test/server'
import { MovieDetailsModal } from './MovieDetailsModal'
import { OPENED_FROM_APP } from './useCloseToParent'

function renderModal({
  movie = makeMovieDetails() as MovieDetails | null,
  movieId = 1 as number | null,
  history = ['/1'],
} = {}) {
  server.use(
    http.get('*/api/movies/1', () =>
      movie ? HttpResponse.json(movie) : HttpResponse.json({}, { status: 502 }),
    ),
  )
  const router = createMemoryRouter(
    [
      { path: '/other', element: <p>Other page</p> },
      {
        path: '/',
        element: (
          <>
            <p>List page</p>
            <Outlet />
          </>
        ),
        children: [{ path: ':movieId', element: <MovieDetailsModal movieId={movieId} /> }],
      },
    ],
    { initialEntries: history },
  )
  const view = render(
    <Provider store={makeStore()}>
      <RouterProvider router={router} />
    </Provider>,
  )
  return { ...view, router }
}

/** Fakes the rating endpoint and records the bodies it receives. */
function mockRating(status = 200) {
  const bodies: unknown[] = []
  server.use(
    http.post('*/api/movies/1/rating', async ({ request }) => {
      bodies.push(await request.json())
      return HttpResponse.json({ success: status === 200 }, { status })
    }),
  )
  return bodies
}

describe('MovieDetailsModal', () => {
  it('shows the formatted movie', async () => {
    const { container } = renderModal()
    expect(await screen.findByRole('heading', { name: 'Dune' })).toBeInTheDocument()
    for (const text of ['2021-10-22', '$165,000,000', '7.8', '12,345', 'English, Mandarin']) {
      expect(screen.getByText(text)).toBeInTheDocument()
    }
    expect(screen.getByRole('dialog', { name: 'Movie Details' })).toBeInTheDocument()
    expect(await findA11yViolations(container)).toEqual([])
  })

  it('shows dashes when release date and languages are missing', async () => {
    renderModal({ movie: makeMovieDetails({ release_date: '', spoken_languages: [] }) })
    expect(await screen.findAllByText('—')).toHaveLength(2)
  })

  it('shows an error when the movie cannot be loaded', async () => {
    renderModal({ movie: null })
    expect(await screen.findByRole('alert')).toHaveTextContent('Failed to load movie details.')
  })

  it('shows an error for an invalid id without calling the API', () => {
    renderModal({ movieId: null })
    expect(screen.getByRole('alert')).toHaveTextContent('Failed to load movie details.')
  })

  it('goes to the parent page when opened from a direct link', async () => {
    const { router } = renderModal()
    await userEvent.click(await screen.findByRole('button', { name: 'Close dialog' }))
    expect(router.state.location.pathname).toBe('/')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('goes back in the history when opened from a link in the app', async () => {
    const { router } = renderModal({ history: ['/other'] })
    await router.navigate('/1', { state: OPENED_FROM_APP })
    await userEvent.click(await screen.findByRole('button', { name: 'Close dialog' }))
    expect(await screen.findByText('Other page')).toBeInTheDocument()
  })

  it('closes on a backdrop click, but not on a click inside', async () => {
    const { router } = renderModal()
    await userEvent.click(await screen.findByText('Overview'))
    expect(router.state.location.pathname).toBe('/1')

    await userEvent.click(screen.getByRole('dialog'))
    expect(router.state.location.pathname).toBe('/')
  })
})

describe('RatingForm', () => {
  it('submits the chosen rating and thanks the user', async () => {
    const bodies = mockRating()
    renderModal()
    fireEvent.change(await screen.findByRole('slider', { name: 'Your rating' }), {
      target: { value: '8.5' },
    })
    await userEvent.click(screen.getByRole('button', { name: 'Submit rating' }))

    expect(await screen.findByText('Thanks! Your rating: 8.5')).toBeInTheDocument()
    expect(bodies).toEqual([{ value: 8.5 }])
  })

  it('does not thank the user when saving fails', async () => {
    mockRating(502)
    renderModal()
    await userEvent.click(await screen.findByRole('button', { name: 'Submit rating' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Could not save your rating.')
    expect(screen.queryByText(/Thanks!/)).not.toBeInTheDocument()
  })
})
