import { GetAllMoviesResponse, Movie } from '../../shared/models/movies.models';
import { MoviesApiActions, MoviesCacheActions, MoviesPageActions } from './movies.actions';
import { initialMoviesState, moviesFeature } from './movies.reducer';

const { reducer } = moviesFeature;

describe('movies reducer', () => {
  it('resets the page when the filter changes', () => {
    const state = reducer(
      { ...initialMoviesState, page: 4 },
      MoviesPageActions.filterChanged({ filter: 'matrix' }),
    );
    expect(state.filter).toBe('matrix');
    expect(state.page).toBe(1);
  });

  it('toggles a movie selection on and off', () => {
    const selected = reducer(initialMoviesState, MoviesPageActions.toggleSelection({ id: 7 }));
    expect(selected.selectedIds).toEqual([7]);
    const unselected = reducer(selected, MoviesPageActions.toggleSelection({ id: 7 }));
    expect(unselected.selectedIds).toEqual([]);
  });

  it('stores the API response on load success', () => {
    const response: GetAllMoviesResponse = {
      page: 2,
      results: [{ id: 1, title: 'A' } as Movie],
      total_pages: 10,
      total_results: 200,
    };
    const state = reducer(
      { ...initialMoviesState, loading: true },
      MoviesApiActions.loadSuccess({ query: { filter: '', page: 2 }, response }),
    );
    expect(state.movies.length).toBe(1);
    expect(state.page).toBe(2);
    expect(state.totalPages).toBe(10);
    expect(state.loading).toBeFalse();
  });

  it('derives the selected count', () => {
    const state = { movies: { ...initialMoviesState, selectedIds: [1, 2, 3] } };
    expect(moviesFeature.selectSelectedCount(state)).toBe(3);
  });

  describe('cache', () => {
    const response: GetAllMoviesResponse = {
      page: 1,
      results: [{ id: 42, title: 'Cached' } as Movie],
      total_pages: 5,
      total_results: 100,
    };
    const query = { filter: '', page: 1 };

    it('stores each loaded query in the cache', () => {
      const state = reducer(initialMoviesState, MoviesApiActions.loadSuccess({ query, response }));
      expect(state.cache['popular:1']).toBe(response);
      expect(moviesFeature.selectIsQueryCached({ movies: state })).toBeTrue();
    });

    it('serves a cache hit from the store', () => {
      const cached = { ...initialMoviesState, cache: { 'popular:1': response }, loading: true };
      const state = reducer(cached, MoviesCacheActions.hit({ query }));
      expect(state.movies[0].id).toBe(42);
      expect(state.totalPages).toBe(5);
      expect(state.loading).toBeFalse();
    });

    it('treats short filters as the popular list', () => {
      const state = { movies: { ...initialMoviesState, filter: 'ab', page: 3 } };
      expect(moviesFeature.selectQuery(state)).toEqual({ filter: '', page: 3 });
    });
  });
});
