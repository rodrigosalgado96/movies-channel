import { createSelector, createSlice, type PayloadAction } from '@reduxjs/toolkit'
import { moviesAdded } from '~/features/collections/collectionsSlice'
import { toQuery } from './moviesQuery'

interface MoviesState {
  filter: string
  page: number
  selectedIds: number[]
}

const initialState: MoviesState = { filter: '', page: 1, selectedIds: [] }

/** What the user chose on the movies page. The movies themselves live in the RTK Query cache. */
export const moviesSlice = createSlice({
  name: 'movies',
  initialState,
  reducers: {
    // Immer lets us write "mutations" here; Redux still receives a new immutable state.
    filterChanged(state, { payload: filter }: PayloadAction<string>) {
      const searchChanged = toQuery(filter, 1).filter !== toQuery(state.filter, 1).filter
      if (searchChanged) state.page = 1
      state.filter = filter
    },
    pageChanged(state, { payload: page }: PayloadAction<number>) {
      state.page = page
    },
    selectionToggled(state, { payload: id }: PayloadAction<number>) {
      const index = state.selectedIds.indexOf(id)
      if (index === -1) state.selectedIds.push(id)
      else state.selectedIds.splice(index, 1)
    },
  },
  // Reacts to an action of another slice: once the movies are in a collection, the selection ends.
  extraReducers: (builder) => {
    builder.addCase(moviesAdded, (state) => {
      state.selectedIds = []
    })
  },
  selectors: {
    selectFilter: (state) => state.filter,
    selectSelectedIds: (state) => state.selectedIds,
    // Memoized because it returns an object: a new one each time would force extra renders.
    selectQuery: createSelector(
      [(state: MoviesState) => state.filter, (state: MoviesState) => state.page],
      toQuery,
    ),
  },
})

export const { filterChanged, pageChanged, selectionToggled } = moviesSlice.actions
export const { selectFilter, selectSelectedIds, selectQuery } = moviesSlice.selectors
