import { createListenerMiddleware, isAnyOf, type Dispatch } from '@reduxjs/toolkit'
import {
  collectionCreated,
  collectionDeleted,
  collectionsHydrated,
  movieRemoved,
  moviesAdded,
  selectCollections,
  type CollectionsState,
  type UserCollection,
} from './collectionsSlice'

export const STORAGE_KEY = 'user:collections'

/** Saves the collections after each action that changes them, like an NgRx effect. */
const listener = createListenerMiddleware<{ collections: CollectionsState }>()

listener.startListening({
  matcher: isAnyOf(collectionCreated, moviesAdded, movieRemoved, collectionDeleted),
  effect: (_action, { getState }) => writeCollections(selectCollections(getState())),
})

export const collectionsPersistence = listener.middleware

/**
 * Loads the saved collections and follows changes made in other tabs, so that one tab
 * does not overwrite what another one saved. Returns a function that stops following.
 */
export function connectCollectionsToStorage(dispatch: Dispatch): () => void {
  const load = () => dispatch(collectionsHydrated(readCollections()))

  function onStorage({ key }: StorageEvent) {
    // The key is null when the whole storage is cleared.
    if (key === STORAGE_KEY || key === null) load()
  }

  load()
  window.addEventListener('storage', onStorage)
  return () => window.removeEventListener('storage', onStorage)
}

function readCollections(): UserCollection[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]')
    return Array.isArray(saved) ? saved.filter(isUserCollection) : []
  } catch {
    // Corrupted or blocked storage: start empty instead of breaking the page.
    return []
  }
}

function writeCollections(collections: UserCollection[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(collections))
  } catch (error) {
    console.error('Could not save the collections.', error)
  }
}

/** The user can edit localStorage, so its content is checked before it reaches the store. */
function isUserCollection(value: unknown): value is UserCollection {
  if (typeof value !== 'object' || value === null) return false
  const { id, title, description, movieIds, createdAt, updatedAt } = value as Record<
    string,
    unknown
  >
  return (
    [id, title, description, createdAt, updatedAt].every((field) => typeof field === 'string') &&
    Array.isArray(movieIds) &&
    movieIds.every((movieId) => typeof movieId === 'number')
  )
}
