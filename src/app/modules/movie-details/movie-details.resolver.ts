import { inject } from '@angular/core';
import { ResolveFn } from '@angular/router';
import { catchError, of } from 'rxjs';
import { MovieDetails } from '../../shared/models/movies.models';
import { MoviesService } from '../../shared/services/movies.service';

export const movieDetailsResolver: ResolveFn<MovieDetails | null> = (route) => {
  const idParam = route.paramMap.get('movieId');
  const movieId = idParam ? Number(idParam) : NaN;

  if (!Number.isFinite(movieId)) {
    return of(null);
  }

  return inject(MoviesService).getMovieDetails(movieId).pipe(catchError(() => of(null)));
};

