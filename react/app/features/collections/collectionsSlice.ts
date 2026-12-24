import { createEntityAdapter, createSlice, nanoid, type PayloadAction } from '@reduxjs/toolkit'

export interface UserCollection {
  id: string
  title: string
  description: string
  movieIds: number[]
  createdAt: string
  updatedAt: string
}

const collectionsAdapter = createEntityAdapter<UserCollection>({
  sortComparer: (a, b) => b.createdAt.localeCompare(a.createdAt),
})

const initialState = collectionsAdapter.getInitialState({
  /** False until localStorage is read. The server cannot read it, so "no collections" is unknown there. */
  hydrated: false,
})

export type CollectionsState = typeof initialState

const now = () => new Date().toISOString()

/** The user's collections. They store only movie ids; the details come from the RTK Query cache. */
export const collectionsSlice = createSlice({
  name: 'collections',
  initialState,
  reducers: {
    collectionsHydrated(state, { payload }: PayloadAction<UserCollection[]>) {
      collectionsAdapter.setAll(state, payload)
      state.hydrated = true
    },
    // Reducers must be pure, so random ids and dates are created in `prepare`, before the reducer runs.
    collectionCreated: {
      prepare({ title, description }: { title: string; description: string }) {
        const createdAt = now()
        const collection: UserCollection = {
          id: nanoid(),
          title,
          description,
          movieIds: [],
          createdAt,
          updatedAt: createdAt,
        }
        return { payload: collection }
      },
      reducer: collectionsAdapter.addOne<CollectionsState>,
    },
    moviesAdded: {
      prepare: (payload: { collectionId: string; movieIds: number[] }) => ({
        payload: { ...payload, updatedAt: now() },
      }),
      reducer(
        state,
        { payload }: PayloadAction<{ collectionId: string; movieIds: number[]; updatedAt: string }>,
      ) {
        const collection = state.entities[payload.collectionId]
        if (!collection) return
        collection.movieIds = [...new Set([...collection.movieIds, ...payload.movieIds])]
        collection.updatedAt = payload.updatedAt
      },
    },
    movieRemoved: {
      prepare: (payload: { collectionId: string; movieId: number }) => ({
        payload: { ...payload, updatedAt: now() },
      }),
      reducer(
        state,
        { payload }: PayloadAction<{ collectionId: string; movieId: number; updatedAt: string }>,
      ) {
        const collection = state.entities[payload.collectionId]
        if (!collection) return
        collection.movieIds = collection.movieIds.filter((id) => id !== payload.movieId)
        collection.updatedAt = payload.updatedAt
      },
    },
    collectionDeleted(state, { payload }: PayloadAction<{ collectionId: string }>) {
      collectionsAdapter.removeOne(state, payload.collectionId)
    },
  },
  selectors: {
    selectCollections: collectionsAdapter.getSelectors().selectAll,
    selectCollectionById: (state, id: string): UserCollection | undefined => state.entities[id],
    selectCollectionsHydrated: (state) => state.hydrated,
  },
})

export const {
  collectionsHydrated,
  collectionCreated,
  moviesAdded,
  movieRemoved,
  collectionDeleted,
} = collectionsSlice.actions
export const { selectCollections, selectCollectionById, selectCollectionsHydrated } =
  collectionsSlice.selectors
