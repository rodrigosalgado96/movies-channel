import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { Provider } from 'react-redux'
import { createMemoryRouter, RouterProvider, useParams } from 'react-router'
import { beforeEach, describe, expect, it } from 'vitest'
import { selectionToggled } from '~/features/movies/moviesSlice'
import { makeStore } from '~/store/store'
import { findA11yViolations } from '~test/axe'
import { makeMovieDetails } from '~test/movies'
import { server } from '~test/server'
import { AddToCollection } from './AddToCollection'
import { CollectionDetailsPage } from './CollectionDetailsPage'
import { CollectionsPage } from './CollectionsPage'
import {
  collectionCreated,
  collectionsHydrated,
  moviesAdded,
  selectCollections,
} from './collectionsSlice'
import { CreateCollectionPage } from './CreateCollectionPage'

/** A store with one collection for each list of movie ids. */
function makeHydratedStore(...movieIdLists: number[][]) {
  const store = makeStore()
  store.dispatch(collectionsHydrated([]))
  const ids = movieIdLists.map((movieIds, index) => {
    const { payload } = store.dispatch(
      collectionCreated({ title: `Collection ${index + 1}`, description: 'My picks' }),
    )
    store.dispatch(moviesAdded({ collectionId: payload.id, movieIds }))
    return payload.id
  })
  return { store, ids }
}

function DetailsRoute() {
  return <CollectionDetailsPage collectionId={useParams().collectionId ?? ''} />
}

function renderAt(path: string, store: ReturnType<typeof makeStore>) {
  const router = createMemoryRouter(
    [
      { path: '/', element: <AddToCollection /> },
      { path: '/collections', element: <CollectionsPage /> },
      { path: '/collections/create', element: <CreateCollectionPage /> },
      { path: '/collections/:collectionId', element: <DetailsRoute /> },
    ],
    { initialEntries: [path] },
  )
  const view = render(
    <Provider store={store}>
      <RouterProvider router={router} />
    </Provider>,
  )
  return { ...view, router }
}

beforeEach(() => localStorage.clear())

describe('CollectionsPage', () => {
  it('does not claim to be empty before the storage is read', () => {
    renderAt('/collections', makeStore())
    expect(screen.getByText('Loading…')).toBeInTheDocument()
    expect(screen.queryByText('No collections yet.')).not.toBeInTheDocument()
  })

  it('shows an empty message', () => {
    renderAt('/collections', makeHydratedStore().store)
    expect(screen.getByText('No collections yet.')).toBeInTheDocument()
  })

  it('links to each collection with its movie count', async () => {
    const { store, ids } = makeHydratedStore([1], [1, 2])
    const { container } = renderAt('/collections', store)
    expect(screen.getByRole('link', { name: /Collection 1.*1 movie$/ })).toHaveAttribute(
      'href',
      `/collections/${ids[0]}`,
    )
    expect(screen.getByRole('link', { name: /Collection 2.*2 movies$/ })).toBeInTheDocument()
    expect(await findA11yViolations(container)).toEqual([])
  })
})

describe('CreateCollectionPage', () => {
  it('creates a trimmed collection and opens it', async () => {
    const { store } = makeHydratedStore()
    const { router } = renderAt('/collections/create', store)
    await userEvent.type(screen.getByRole('textbox', { name: 'Title' }), '  Sci-fi ')
    await userEvent.type(screen.getByRole('textbox', { name: 'Description' }), 'Space')
    await userEvent.click(screen.getByRole('button', { name: 'Create' }))

    await screen.findByText('Back to collections')
    const [collection] = selectCollections(store.getState())
    expect(collection).toMatchObject({ title: 'Sci-fi', description: 'Space', movieIds: [] })
    await expect.poll(() => router.state.location.pathname).toBe(`/collections/${collection.id}`)
  })

  it('rejects a blank title, then clears the error', async () => {
    const { store } = makeHydratedStore()
    const { container } = renderAt('/collections/create', store)
    const title = screen.getByRole('textbox', { name: 'Title' })
    await userEvent.type(title, '   ')
    await userEvent.click(screen.getByRole('button', { name: 'Create' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Enter a title.')
    expect(title).toHaveFocus()
    expect(title).toHaveAccessibleDescription('Enter a title.')
    expect(await findA11yViolations(container)).toEqual([])
    expect(selectCollections(store.getState())).toEqual([])

    await userEvent.type(title, 'Ok')
    await expect.poll(() => screen.queryByRole('alert')).toBeNull()
  })
})

describe('CollectionDetailsPage', () => {
  const mockDetails = () =>
    server.use(
      http.get('*/api/movies/:movieId', ({ params }) =>
        params.movieId === '2'
          ? HttpResponse.json({}, { status: 502 })
          : HttpResponse.json(
              makeMovieDetails({ id: Number(params.movieId), title: `Movie ${params.movieId}` }),
            ),
      ),
    )

  it('keeps the other movies when one fails to load', async () => {
    mockDetails()
    const { store, ids } = makeHydratedStore([1, 2, 3])
    const { container } = renderAt(`/collections/${ids[0]}`, store)
    expect(await screen.findByRole('link', { name: 'Movie 1' })).toHaveAttribute(
      'href',
      `/collections/${ids[0]}/1`,
    )
    expect(await screen.findByRole('link', { name: 'Movie 3' })).toBeInTheDocument()
    expect(await screen.findByText(/Could not load this movie/)).toBeInTheDocument()
    expect(await findA11yViolations(container)).toEqual([])
  })

  it('removes a movie and keeps the focus on the page', async () => {
    mockDetails()
    const { store, ids } = makeHydratedStore([1])
    renderAt(`/collections/${ids[0]}`, store)
    await userEvent.click(
      await screen.findByRole('button', { name: 'Remove Movie 1 from collection' }),
    )
    expect(screen.getByText('No movies in this collection.')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Collection 1' })).toHaveFocus()
  })

  it('deletes the collection only after confirmation', async () => {
    const { store, ids } = makeHydratedStore([], [])
    const { container, router } = renderAt(`/collections/${ids[0]}`, store)
    const openButton = screen.getByRole('button', { name: 'Delete collection' })

    await userEvent.click(openButton)
    expect(screen.getByRole('dialog', { name: /Delete .Collection 1/ })).toBeInTheDocument()
    expect(await findA11yViolations(container)).toEqual([])
    await userEvent.click(screen.getByRole('button', { name: 'Cancel' }))
    expect(selectCollections(store.getState())).toHaveLength(2)

    await userEvent.click(openButton)
    await userEvent.click(screen.getByRole('button', { name: 'Delete' }))
    await screen.findByRole('heading', { name: 'Your Collections' })
    expect(router.state.location.pathname).toBe('/collections')
    await expect
      .poll(() => selectCollections(store.getState()).map(({ title }) => title))
      .toEqual(['Collection 2'])
  })

  it('explains when the collection does not exist', async () => {
    renderAt('/collections/unknown', makeHydratedStore().store)
    expect(await screen.findByRole('heading', { name: 'Collection not found' })).toBeInTheDocument()
  })
})

describe('AddToCollection', () => {
  const openButton = () => screen.getByRole('button', { name: /Add to collection/ })

  it('is hidden until a movie is selected', () => {
    renderAt('/', makeHydratedStore([]).store)
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })

  it('adds the selected movies to the chosen collection', async () => {
    const { store } = makeHydratedStore([5])
    store.dispatch(selectionToggled(7))
    store.dispatch(selectionToggled(8))
    const { container } = renderAt('/', store)

    await userEvent.click(openButton())
    expect(screen.getByRole('button', { name: 'Add' })).toBeDisabled()
    expect(await findA11yViolations(container)).toEqual([])
    await userEvent.click(screen.getByRole('radio', { name: /Collection 1/ }))
    await userEvent.click(screen.getByRole('button', { name: 'Add' }))

    expect(selectCollections(store.getState())[0].movieIds).toEqual([5, 7, 8])
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.getByText('Added 2 movies to Collection 1.')).toHaveFocus()
  })

  it('changes nothing when cancelled', async () => {
    const { store } = makeHydratedStore([5])
    store.dispatch(selectionToggled(7))
    renderAt('/', store)
    await userEvent.click(openButton())
    await userEvent.click(screen.getByRole('button', { name: 'Cancel' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(openButton()).toHaveTextContent('(1)')
    expect(selectCollections(store.getState())[0].movieIds).toEqual([5])
  })

  it('offers to create a collection when there is none', async () => {
    const { store } = makeHydratedStore()
    store.dispatch(selectionToggled(7))
    renderAt('/', store)
    await userEvent.click(openButton())
    await userEvent.click(screen.getByRole('link', { name: 'Create a collection' }))
    expect(await screen.findByRole('heading', { name: 'Create Collection' })).toBeInTheDocument()
  })
})
