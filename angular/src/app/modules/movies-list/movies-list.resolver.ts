import { inject } from '@angular/core';
import { ResolveFn } from '@angular/router';
import { Store } from '@ngrx/store';
import { filter, map, take } from 'rxjs';
import { MoviesPageActions, moviesFeature } from '../../store/movies';

/**
 * Triggers the movies load through the store and holds navigation until it settles.
 * Fetching stays in the effect; components read the result from the store.
 */
export const moviesListResolver: ResolveFn<boolean> = () => {
  const store = inject(Store);
  store.dispatch(MoviesPageActions.opened());
  return store.select(moviesFeature.selectLoading).pipe(
    filter((loading) => !loading),
    take(1),
    map(() => true),
  );
};
