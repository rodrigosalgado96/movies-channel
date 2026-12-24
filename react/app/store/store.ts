import { combineSlices, configureStore } from '@reduxjs/toolkit'
import { collectionsSlice } from '~/features/collections/collectionsSlice'
import { collectionsPersistence } from '~/features/collections/collectionsStorage'
import { moviesSlice } from '~/features/movies/moviesSlice'
import { tmdbApi } from './tmdbApi'

const rootReducer = combineSlices(moviesSlice, collectionsSlice, tmdbApi)

export type RootState = ReturnType<typeof rootReducer>
export type AppStore = ReturnType<typeof makeStore>
export type AppDispatch = AppStore['dispatch']

/** API responses a server loader already fetched, ready to go into the RTK Query cache. */
export type CacheSeed = Parameters<typeof tmdbApi.util.upsertQueryEntries>[0][number]

export function makeStore(seeds: CacheSeed[] = []) {
  const store = configureStore({
    reducer: rootReducer,
    middleware: (getDefaultMiddleware) => 
      getDefaultMiddleware().prepend(collectionsPersistence).concat(tmdbApi.middleware),
  })
  if (seeds.length > 0) store.dispatch(tmdbApi.util.upsertQueryEntries(seeds))
  return store
}

let browserStore: AppStore | undefined

/**
 * The browser keeps a single store. The server creates one per request,
 * so one visitor never sees another visitor's state.
 */
export function getStore(seeds?: CacheSeed[]): AppStore {
  if (typeof window === 'undefined') return makeStore(seeds)
  return (browserStore ??= makeStore(seeds))
}
