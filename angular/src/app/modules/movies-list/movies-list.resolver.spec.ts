import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { Observable } from 'rxjs';
import { MoviesPageActions, initialMoviesState } from '../../store/movies';
import { moviesListResolver } from './movies-list.resolver';

describe('moviesListResolver', () => {
  let store: MockStore;

  function resolve(): Observable<boolean> {
    return TestBed.runInInjectionContext(
      () =>
        moviesListResolver(
          {} as ActivatedRouteSnapshot,
          {} as RouterStateSnapshot,
        ) as Observable<boolean>,
    );
  }

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideMockStore({ initialState: { movies: { ...initialMoviesState, loading: true } } }),
      ],
    });
    store = TestBed.inject(MockStore);
    spyOn(store, 'dispatch');
  });

  it('dispatches "opened" so the effect loads the movies', () => {
    resolve().subscribe();
    expect(store.dispatch).toHaveBeenCalledWith(MoviesPageActions.opened());
  });

  it('holds navigation until loading finishes', () => {
    let resolved: boolean | undefined;
    resolve().subscribe((value) => (resolved = value));
    expect(resolved).toBeUndefined();

    store.setState({ movies: { ...initialMoviesState, loading: false } });

    expect(resolved).toBeTrue();
  });
});
