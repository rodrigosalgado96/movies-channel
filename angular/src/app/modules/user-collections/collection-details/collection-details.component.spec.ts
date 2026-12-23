import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { of } from 'rxjs';
import { MovieDetails } from '../../../shared/models/movies.models';
import { UserCollection } from '../../../shared/models/user.models';
import { MoviesService } from '../../../shared/services/movies.service';
import {
  CollectionsPageActions,
  collectionsAdapter,
  createCollection,
  initialCollectionsState,
} from '../../../store/collections';
import { CollectionDetailsComponent } from './collection-details.component';

describe('CollectionDetailsComponent', () => {
  const filled: UserCollection = {
    ...createCollection('Favorites', 'Best ones'),
    movieIds: [1, 2],
  };
  const empty = createCollection('Empty', '');
  let moviesService: jasmine.SpyObj<MoviesService>;
  let store: MockStore;
  let harness: RouterTestingHarness;

  async function open(id: string): Promise<HTMLElement> {
    await harness.navigateByUrl(`/collections/${id}`, CollectionDetailsComponent);
    harness.detectChanges();
    return harness.routeNativeElement as HTMLElement;
  }

  beforeEach(async () => {
    moviesService = jasmine.createSpyObj<MoviesService>('MoviesService', ['getMovieDetails']);
    moviesService.getMovieDetails.and.callFake((id: number) =>
      of({ id, title: `Movie ${id}` } as MovieDetails),
    );

    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([
          { path: 'collections', children: [] },
          { path: 'collections/:collectionId', component: CollectionDetailsComponent },
        ]),
        provideMockStore({
          initialState: {
            collections: collectionsAdapter.setAll([filled, empty], initialCollectionsState),
          },
        }),
        { provide: MoviesService, useValue: moviesService },
      ],
    });
    store = TestBed.inject(MockStore);
    spyOn(store, 'dispatch');
    harness = await RouterTestingHarness.create();
  });

  it('shows the collection title, description and movies', async () => {
    const el = await open(filled.id);

    expect(el.querySelector('h1')?.textContent).toContain('Favorites');
    expect(el.querySelector('.desc')?.textContent).toContain('Best ones');
    const titles = Array.from(el.querySelectorAll('.movie-title')).map((t) => t.textContent);
    expect(titles).toEqual(['Movie 1', 'Movie 2']);
    expect(moviesService.getMovieDetails).toHaveBeenCalledTimes(2);
  });

  it('does not call the API for an empty collection', async () => {
    const el = await open(empty.id);
    expect(el.querySelector('.empty')?.textContent).toContain('No movies in this collection');
    expect(moviesService.getMovieDetails).not.toHaveBeenCalled();
  });

  it('removes a movie from the collection', async () => {
    const el = await open(filled.id);

    el.querySelector<HTMLButtonElement>('button.remove')?.click();
    harness.detectChanges();

    expect(store.dispatch).toHaveBeenCalledWith(
      CollectionsPageActions.movieRemoved({
        collectionId: filled.id,
        movieId: 1,
        updatedAt: jasmine.any(String) as unknown as string,
      }),
    );
    expect(el.querySelectorAll('.movie-row').length).toBe(1);
  });

  it('goes back to the collections hub', async () => {
    const el = await open(filled.id);
    const router = TestBed.inject(Router);
    spyOn(router, 'navigate').and.resolveTo(true);

    el.querySelector<HTMLButtonElement>('button.back-button')?.click();

    expect(router.navigate).toHaveBeenCalledWith(['/collections']);
  });
});
