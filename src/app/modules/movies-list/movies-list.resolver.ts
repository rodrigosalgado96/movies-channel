import { inject } from '@angular/core';
import { ResolveFn } from '@angular/router';
import { catchError, of, tap } from 'rxjs';
import { GetAllMoviesResponse } from '../../shared/models/movies.models';
import { MoviesService } from '../../shared/services/movies.service';

export const moviesListResolver: ResolveFn<GetAllMoviesResponse> = () => {
  const key = 'movies:popular:page:1';
  try {
    if (typeof localStorage !== 'undefined') {
      const raw = localStorage.getItem(key);
      if (raw) {
        const parsed = JSON.parse(raw) as GetAllMoviesResponse;
        if (parsed && Array.isArray(parsed.results)) {
          return of(parsed);
        }
      }
    }
  } catch {}

  return inject(MoviesService).getPopular(1).pipe(
    tap((res) => {
      try {
        if (typeof localStorage !== 'undefined') {
          localStorage.setItem(key, JSON.stringify(res));
        }
      } catch {}
    }),
    catchError(() => of({ page: 1, results: [], total_pages: 1, total_results: 0 })),
  );
};
