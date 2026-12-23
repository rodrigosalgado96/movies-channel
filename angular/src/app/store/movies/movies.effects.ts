import { inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { concatLatestFrom } from '@ngrx/operators';
import { Store } from '@ngrx/store';
import { catchError, debounceTime, filter, map, merge, of, switchMap } from 'rxjs';
import { MoviesService } from '../../shared/services/movies.service';
import { MoviesApiActions, MoviesCacheActions, MoviesPageActions } from './movies.actions';
import { moviesFeature } from './movies.reducer';
import { MIN_SEARCH_LENGTH } from './movies.query';

const SEARCH_DEBOUNCE_MS = 300;

export const loadMovies = createEffect(
  (
    actions$ = inject(Actions),
    store = inject(Store),
    moviesService = inject(MoviesService),
  ) => {
    const filterChanged$ = actions$.pipe(
      ofType(MoviesPageActions.filterChanged),
      map(({ filter }) => filter.trim()),
      filter((value) => value.length === 0 || value.length >= MIN_SEARCH_LENGTH),
      debounceTime(SEARCH_DEBOUNCE_MS),
    );
    const pageRequested$ = actions$.pipe(
      ofType(MoviesPageActions.opened, MoviesPageActions.pageChanged),
    );

    return merge(filterChanged$, pageRequested$).pipe(
      concatLatestFrom(() => [
        store.select(moviesFeature.selectQuery),
        store.select(moviesFeature.selectIsQueryCached),
      ]),
      switchMap(([, query, isCached]) => {
        // Already fetched in this session: serve it from the store.
        if (isCached) {
          return of(MoviesCacheActions.hit({ query }));
        }
        const request$ = query.filter
          ? moviesService.getFiltered(query.filter, query.page)
          : moviesService.getPopular(query.page);
        return request$.pipe(
          map((response) => MoviesApiActions.loadSuccess({ query, response })),
          catchError(() => of(MoviesApiActions.loadFailure({ error: 'Failed to load movies.' }))),
        );
      }),
    );
  },
  { functional: true },
);
