import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { selectionToggled, selectSelectedIds } from '~/features/movies/moviesSlice'
import { makeStore } from '~/store/store'
import {
  collectionCreated,
  collectionDeleted,
  movieRemoved,
  moviesAdded,
  selectCollectionById,
  selectCollections,
  selectCollectionsHydrated,
} from './collectionsSlice'
import { connectCollectionsToStorage, STORAGE_KEY } from './collectionsStorage'

const saved = () => JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null') as unknown

function makeStoreWithCollection() {
  const store = makeStore()
  const { payload } = store.dispatch(collectionCreated({ title: 'Favorites', description: '' }))
  return { store, id: payload.id }
}

beforeEach(() => localStorage.clear())
afterEach(() => vi.useRealTimers())

describe('collectionsSlice', () => {
  it('lists the newest collection first', () => {
    vi.useFakeTimers({ now: new Date('2026-01-01') })
    const { store } = makeStoreWithCollection()
    vi.setSystemTime(new Date('2026-01-02'))
    store.dispatch(collectionCreated({ title: 'Newer', description: '' }))
    expect(selectCollections(store.getState()).map(({ title }) => title)).toEqual([
      'Newer',
      'Favorites',
    ])
  })

  it('adds movies without duplicates and clears the selection', () => {
    const { store, id } = makeStoreWithCollection()
    store.dispatch(selectionToggled(2))
    store.dispatch(moviesAdded({ collectionId: id, movieIds: [1, 2] }))
    store.dispatch(moviesAdded({ collectionId: id, movieIds: [2, 3] }))
    expect(selectCollectionById(store.getState(), id)?.movieIds).toEqual([1, 2, 3])
    expect(selectSelectedIds(store.getState())).toEqual([])
  })

  it('removes a movie', () => {
    const { store, id } = makeStoreWithCollection()
    store.dispatch(moviesAdded({ collectionId: id, movieIds: [1, 2] }))
    store.dispatch(movieRemoved({ collectionId: id, movieId: 1 }))
    expect(selectCollectionById(store.getState(), id)?.movieIds).toEqual([2])
  })

  it('deletes only the given collection', () => {
    const { store, id } = makeStoreWithCollection()
    store.dispatch(collectionCreated({ title: 'Other', description: '' }))
    store.dispatch(collectionDeleted({ collectionId: id }))
    expect(selectCollections(store.getState()).map(({ title }) => title)).toEqual(['Other'])
    expect(saved()).toEqual(selectCollections(store.getState()))
  })

  it('ignores an unknown collection', () => {
    const { store } = makeStoreWithCollection()
    const before = selectCollections(store.getState())
    store.dispatch(moviesAdded({ collectionId: 'nope', movieIds: [1] }))
    store.dispatch(movieRemoved({ collectionId: 'nope', movieId: 1 }))
    expect(selectCollections(store.getState())).toEqual(before)
  })
})

describe('collections storage', () => {
  it('saves every change and loads it into a new store', () => {
    const { store, id } = makeStoreWithCollection()
    store.dispatch(moviesAdded({ collectionId: id, movieIds: [1, 2] }))
    store.dispatch(movieRemoved({ collectionId: id, movieId: 1 }))
    expect(saved()).toEqual(selectCollections(store.getState()))

    const reloaded = makeStore()
    expect(selectCollectionsHydrated(reloaded.getState())).toBe(false)
    connectCollectionsToStorage(reloaded.dispatch)()
    expect(selectCollectionsHydrated(reloaded.getState())).toBe(true)
    expect(selectCollectionById(reloaded.getState(), id)?.movieIds).toEqual([2])
  })

  it.each(['not json', '{"a":1}', '[{"id":1}, null]'])('starts empty when storage holds %s', (raw) => {
    localStorage.setItem(STORAGE_KEY, raw)
    const store = makeStore()
    connectCollectionsToStorage(store.dispatch)()
    expect(selectCollections(store.getState())).toEqual([])
  })

  it('follows changes from another tab until disconnected', () => {
    const { store } = makeStoreWithCollection()
    const disconnect = connectCollectionsToStorage(store.dispatch)

    localStorage.setItem(STORAGE_KEY, '[]')
    window.dispatchEvent(new StorageEvent('storage', { key: 'other' }))
    expect(selectCollections(store.getState())).toHaveLength(1)
    window.dispatchEvent(new StorageEvent('storage', { key: STORAGE_KEY }))
    expect(selectCollections(store.getState())).toHaveLength(0)

    disconnect()
    store.dispatch(collectionCreated({ title: 'Mine', description: '' }))
    localStorage.setItem(STORAGE_KEY, '[]')
    window.dispatchEvent(new StorageEvent('storage', { key: STORAGE_KEY }))
    expect(selectCollections(store.getState())).toHaveLength(1)
  })
})
