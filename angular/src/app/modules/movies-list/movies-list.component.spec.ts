import { provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { Movie } from '../../shared/models/movies.models';
import {
  CollectionsPageActions,
  collectionsAdapter,
  createCollection,
  initialCollectionsState,
} from '../../store/collections';
import { MoviesPageActions, MoviesState, initialMoviesState } from '../../store/movies';
import { MoviesListComponent } from './movies-list.component';

describe('MoviesListComponent', () => {
  const movies = [
    { id: 1, title: 'Dune', poster_path: null, vote_average: 7 },
    { id: 2, title: 'Alien', poster_path: null, vote_average: 8 },
  ] as Movie[];
  const collection = createCollection('Favorites', '');
  const moviesState: MoviesState = { ...initialMoviesState, movies, page: 2, totalPages: 3 };

  let fixture: ComponentFixture<MoviesListComponent>;
  let component: MoviesListComponent;
  let store: MockStore;
  let el: HTMLElement;

  function setState(movies: Partial<MoviesState>, withCollection = true): void {
    store.setState({
      movies: { ...moviesState, ...movies },
      collections: withCollection
        ? collectionsAdapter.addOne(collection, initialCollectionsState)
        : initialCollectionsState,
    });
    fixture.detectChanges();
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MoviesListComponent],
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
        provideMockStore({
          initialState: { movies: moviesState, collections: initialCollectionsState },
        }),
      ],
    }).compileComponents();

    store = TestBed.inject(MockStore);
    spyOn(store, 'dispatch');
    fixture = TestBed.createComponent(MoviesListComponent);
    component = fixture.componentInstance;
    el = fixture.nativeElement as HTMLElement;
    setState({});
  });

  it('renders one card per movie from the store', () => {
    expect(el.querySelectorAll('app-movie-card').length).toBe(2);
  });

  it('shows an empty message when there are no movies', () => {
    setState({ movies: [] });
    expect(el.querySelector('.no-results')?.textContent).toContain('No movies found');
  });

  it('shows the pagination from the store', () => {
    expect(el.querySelector('.page-info')?.textContent).toContain('Page 2 of 3');
  });

  it('dispatches the sanitized filter (letters and numbers only)', () => {
    const input = el.querySelector<HTMLInputElement>('#movies-filter')!;
    input.value = 'Dune: 2!';
    input.dispatchEvent(new Event('input'));

    expect(store.dispatch).toHaveBeenCalledWith(
      MoviesPageActions.filterChanged({ filter: 'Dune2' }),
    );
  });

  it('changes page only within the valid range', () => {
    component.goToPage(3);
    component.goToPage(0);
    component.goToPage(4);

    expect(store.dispatch).toHaveBeenCalledOnceWith(MoviesPageActions.pageChanged({ page: 3 }));
  });

  it('dispatches a selection toggle', () => {
    component.onToggleMovie(1);
    expect(store.dispatch).toHaveBeenCalledWith(MoviesPageActions.toggleSelection({ id: 1 }));
  });

  it('shows the "add to collection" button only when movies are selected', () => {
    expect(el.querySelector('.selection-actions')).toBeNull();
    setState({ selectedIds: [1, 2] });
    expect(el.querySelector('.selection-actions')?.textContent).toContain('(2)');
  });

  it('adds the selected movies to the chosen collection and clears the selection', () => {
    setState({ selectedIds: [1, 2] });
    component.openCollectionsDialog();
    component.selectedCollectionId.set(collection.id);

    component.confirmAddToCollection();

    expect(store.dispatch).toHaveBeenCalledWith(
      CollectionsPageActions.moviesAdded({
        collectionId: collection.id,
        movieIds: [1, 2],
        updatedAt: jasmine.any(String) as unknown as string,
      }),
    );
    expect(store.dispatch).toHaveBeenCalledWith(MoviesPageActions.clearSelection());
    expect(component.showCollectionsDialog()).toBeFalse();
  });

  it('does nothing when no collection is chosen', () => {
    setState({ selectedIds: [1] });
    component.confirmAddToCollection();
    expect(store.dispatch).not.toHaveBeenCalled();
  });

  it('offers to create a collection when there are none', async () => {
    setState({ selectedIds: [1] }, false);
    const router = TestBed.inject(Router);
    spyOn(router, 'navigate').and.resolveTo(true);
    component.openCollectionsDialog();
    fixture.detectChanges();

    expect(el.querySelector('.no-collections')).not.toBeNull();
    component.goToCreateCollection();

    expect(router.navigate).toHaveBeenCalledWith(['/collections/create']);
    expect(component.showCollectionsDialog()).toBeFalse();
  });
});
