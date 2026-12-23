import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Actions } from '@ngrx/effects';
import { provideMockActions } from '@ngrx/effects/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { Observable, Subject, of, throwError } from 'rxjs';
import { TestScheduler } from 'rxjs/testing';
import { GetAllMoviesResponse } from '../../shared/models/movies.models';
import { MoviesService } from '../../shared/services/movies.service';
import { MoviesApiActions, MoviesCacheActions, MoviesPageActions } from './movies.actions';
import { loadMovies } from './movies.effects';
import { moviesFeature } from './movies.reducer';
import { MoviesQuery } from './movies.query';

describe('loadMovies effect', () => {
  const response: GetAllMoviesResponse = { page: 1, results: [], total_pages: 1, total_results: 0 };
  let actions$: Observable<unknown>;
  let store: MockStore;
  let service: jasmine.SpyObj<MoviesService>;

  function setup(query: MoviesQuery, isCached = false): void {
    store.overrideSelector(moviesFeature.selectQuery, query);
    store.overrideSelector(moviesFeature.selectIsQueryCached, isCached);
    store.refreshState();
  }

  function run(): Observable<unknown> {
    return TestBed.runInInjectionContext(() => loadMovies(TestBed.inject(Actions), store, service));
  }

  beforeEach(() => {
    service = jasmine.createSpyObj<MoviesService>('MoviesService', ['getPopular', 'getFiltered']);
    service.getPopular.and.returnValue(of(response));
    service.getFiltered.and.returnValue(of(response));
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideMockActions(() => actions$),
        provideMockStore(),
      ],
    });
    store = TestBed.inject(MockStore);
  });

  // overrideSelector changes the shared, memoized selectors: reset them for other specs.
  afterEach(() => store.resetSelectors());

  it('serves a cached query from the store without calling the API', () => {
    const query = { filter: '', page: 1 };
    setup(query, true);
    actions$ = of(MoviesPageActions.opened());

    const emitted: unknown[] = [];
    run().subscribe((action) => emitted.push(action));

    expect(emitted).toEqual([MoviesCacheActions.hit({ query })]);
    expect(service.getPopular).not.toHaveBeenCalled();
  });

  it('loads popular movies when there is no search filter', () => {
    const query = { filter: '', page: 3 };
    setup(query);
    actions$ = of(MoviesPageActions.pageChanged({ page: 3 }));

    const emitted: unknown[] = [];
    run().subscribe((action) => emitted.push(action));

    expect(service.getPopular).toHaveBeenCalledWith(3);
    expect(emitted).toEqual([MoviesApiActions.loadSuccess({ query, response })]);
  });

  it('searches when the query has a filter', () => {
    const query = { filter: 'matrix', page: 2 };
    setup(query);
    actions$ = of(MoviesPageActions.pageChanged({ page: 2 }));

    run().subscribe();

    expect(service.getFiltered).toHaveBeenCalledWith('matrix', 2);
    expect(service.getPopular).not.toHaveBeenCalled();
  });

  it('dispatches a failure when the API errors', () => {
    setup({ filter: '', page: 1 });
    service.getPopular.and.returnValue(throwError(() => new Error('401')));
    actions$ = of(MoviesPageActions.opened());

    const emitted: unknown[] = [];
    run().subscribe((action) => emitted.push(action));

    expect(emitted).toEqual([MoviesApiActions.loadFailure({ error: 'Failed to load movies.' })]);
  });

  it('keeps working after a failure', () => {
    setup({ filter: '', page: 1 });
    service.getPopular.and.returnValues(
      throwError(() => new Error('500')),
      of(response),
    );
    const source = new Subject<unknown>();
    actions$ = source;

    const emitted: unknown[] = [];
    run().subscribe((action) => emitted.push(action));
    source.next(MoviesPageActions.opened());
    source.next(MoviesPageActions.opened());

    expect(emitted.length).toBe(2);
    expect(emitted[1]).toEqual(
      MoviesApiActions.loadSuccess({ query: { filter: '', page: 1 }, response }),
    );
  });

  describe('search debounce', () => {
    let scheduler: TestScheduler;

    beforeEach(() => {
      scheduler = new TestScheduler((actual, expected) => expect(actual).toEqual(expected));
    });

    it('waits 300 ms after the last keystroke before loading', () => {
      const query = { filter: 'matrix', page: 1 };
      setup(query);
      scheduler.run(({ hot, expectObservable }) => {
        actions$ = hot('a 99ms b', {
          a: MoviesPageActions.filterChanged({ filter: 'matr' }),
          b: MoviesPageActions.filterChanged({ filter: 'matrix' }),
        });
        expectObservable(run()).toBe('400ms s', {
          s: MoviesApiActions.loadSuccess({ query, response }),
        });
      });
    });

    it('ignores filters with 1 or 2 characters', () => {
      setup({ filter: '', page: 1 });
      scheduler.run(({ hot, expectObservable }) => {
        actions$ = hot('a', { a: MoviesPageActions.filterChanged({ filter: 'ab' }) });
        expectObservable(run()).toBe('');
      });
      expect(service.getPopular).not.toHaveBeenCalled();
    });

    it('reloads the popular list when the filter is cleared', () => {
      const query = { filter: '', page: 1 };
      setup(query);
      scheduler.run(({ hot, expectObservable }) => {
        actions$ = hot('a', { a: MoviesPageActions.filterChanged({ filter: '  ' }) });
        expectObservable(run()).toBe('300ms s', {
          s: MoviesApiActions.loadSuccess({ query, response }),
        });
      });
    });
  });
});
