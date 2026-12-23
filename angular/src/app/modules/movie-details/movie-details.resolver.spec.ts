import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, RouterStateSnapshot, convertToParamMap } from '@angular/router';
import { Observable, of, throwError } from 'rxjs';
import { MovieDetails } from '../../shared/models/movies.models';
import { MoviesService } from '../../shared/services/movies.service';
import { movieDetailsResolver } from './movie-details.resolver';

describe('movieDetailsResolver', () => {
  const details = { id: 5, title: 'Movie' } as MovieDetails;
  let service: jasmine.SpyObj<MoviesService>;

  function resolve(movieId: string | null): MovieDetails | null | undefined {
    const route = {
      paramMap: convertToParamMap(movieId === null ? {} : { movieId }),
    } as ActivatedRouteSnapshot;
    let result: MovieDetails | null | undefined;
    TestBed.runInInjectionContext(
      () =>
        movieDetailsResolver(route, {} as RouterStateSnapshot) as Observable<MovieDetails | null>,
    ).subscribe((value) => (result = value));
    return result;
  }

  beforeEach(() => {
    service = jasmine.createSpyObj<MoviesService>('MoviesService', ['getMovieDetails']);
    TestBed.configureTestingModule({
      providers: [provideZonelessChangeDetection(), { provide: MoviesService, useValue: service }],
    });
  });

  it('loads the details for a numeric id', () => {
    service.getMovieDetails.and.returnValue(of(details));
    expect(resolve('5')).toEqual(details);
    expect(service.getMovieDetails).toHaveBeenCalledWith(5);
  });

  it('returns null for an invalid id without calling the API', () => {
    expect(resolve('abc')).toBeNull();
    expect(resolve(null)).toBeNull();
    expect(service.getMovieDetails).not.toHaveBeenCalled();
  });

  it('returns null when the API fails', () => {
    service.getMovieDetails.and.returnValue(throwError(() => new Error('404')));
    expect(resolve('5')).toBeNull();
  });
});
