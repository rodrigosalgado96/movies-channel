import { createFeature, createReducer, createSelector, on } from '@ngrx/store';
import { GetAllMoviesResponse, Movie } from '../../shared/models/movies.models';
import { MoviesApiActions, MoviesCacheActions, MoviesPageActions } from './movies.actions';
import { queryKey, toQuery } from './movies.query';

export interface MoviesState {
  movies: Movie[];
  page: number;
  totalPages: number;
  filter: string;
  selectedIds: number[];
  loading: boolean;
  error: string | null;
  /** Responses already fetched in this session, keyed by `queryKey()`. */
  cache: Record<string, GetAllMoviesResponse>;
}

export const initialMoviesState: MoviesState = {
  movies: [],
  page: 1,
  totalPages: 1,
  filter: '',
  selectedIds: [],
  loading: false,
  error: null,
  cache: {},
};

function applyResponse(state: MoviesState, response: GetAllMoviesResponse): MoviesState {
  return {
    ...state,
    movies: response.results ?? [],
    page: response.page ?? state.page,
    totalPages: response.total_pages ?? 1,
    loading: false,
    error: null,
  };
}

export const moviesFeature = createFeature({
  name: 'movies',
  reducer: createReducer(
    initialMoviesState,
    on(MoviesPageActions.opened, (state): MoviesState => ({ ...state, loading: true, error: null })),
    on(
      MoviesPageActions.filterChanged,
      (state, { filter }): MoviesState => ({ ...state, filter, page: 1 }),
    ),
    on(
      MoviesPageActions.pageChanged,
      (state, { page }): MoviesState => ({ ...state, page, loading: true, error: null }),
    ),
    on(
      MoviesPageActions.toggleSelection,
      (state, { id }): MoviesState => ({
        ...state,
        selectedIds: state.selectedIds.includes(id)
          ? state.selectedIds.filter((selected) => selected !== id)
          : [...state.selectedIds, id],
      }),
    ),
    on(MoviesPageActions.clearSelection, (state): MoviesState => ({ ...state, selectedIds: [] })),
    on(
      MoviesApiActions.loadSuccess,
      (state, { query, response }): MoviesState =>
        applyResponse({ ...state, cache: { ...state.cache, [queryKey(query)]: response } }, response),
    ),
    on(MoviesCacheActions.hit, (state, { query }): MoviesState => {
      const cached = state.cache[queryKey(query)];
      return cached ? applyResponse(state, cached) : state;
    }),
    on(
      MoviesApiActions.loadFailure,
      (state, { error }): MoviesState => ({ ...state, loading: false, error }),
    ),
  ),
  extraSelectors: ({ selectSelectedIds, selectFilter, selectPage, selectCache }) => {
    const selectQuery = createSelector(selectFilter, selectPage, toQuery);
    return {
      selectSelectedCount: createSelector(selectSelectedIds, (ids) => ids.length),
      selectSelectedIdSet: createSelector(selectSelectedIds, (ids) => new Set(ids)),
      selectQuery,
      selectIsQueryCached: createSelector(
        selectQuery,
        selectCache,
        (query, cache) => queryKey(query) in cache,
      ),
    };
  },
});
