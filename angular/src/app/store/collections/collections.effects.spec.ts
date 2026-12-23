import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Actions, ROOT_EFFECTS_INIT } from '@ngrx/effects';
import { provideMockActions } from '@ngrx/effects/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { Observable, of } from 'rxjs';
import { CollectionsPageActions, CollectionsStorageActions } from './collections.actions';
import { hydrateCollections, persistCollections } from './collections.effects';
import { collectionsFeature } from './collections.reducer';
import { createCollection } from './collection.factory';

const STORAGE_KEY = 'user:collections';

describe('collections effects', () => {
  let actions$: Observable<unknown>;
  let saved: string | null;

  beforeEach(() => {
    saved = localStorage.getItem(STORAGE_KEY);
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideMockActions(() => actions$),
        provideMockStore(),
      ],
    });
  });

  afterEach(() => {
    // overrideSelector changes the shared, memoized selectors: reset them for other specs.
    TestBed.inject(MockStore).resetSelectors();
    if (saved === null) {
      localStorage.removeItem(STORAGE_KEY);
    } else {
      localStorage.setItem(STORAGE_KEY, saved);
    }
  });

  describe('hydrateCollections', () => {
    function hydrate(): unknown[] {
      actions$ = of({ type: ROOT_EFFECTS_INIT });
      const emitted: unknown[] = [];
      hydrateCollections(TestBed.inject(Actions)).subscribe((action) => emitted.push(action));
      return emitted;
    }

    it('loads collections from localStorage on startup', () => {
      const collection = createCollection('Favorites', '');
      localStorage.setItem(STORAGE_KEY, JSON.stringify([collection]));

      expect(hydrate()).toEqual([
        CollectionsStorageActions.hydrated({ collections: [collection] }),
      ]);
    });

    it('starts empty when nothing is stored', () => {
      localStorage.removeItem(STORAGE_KEY);
      expect(hydrate()).toEqual([CollectionsStorageActions.hydrated({ collections: [] })]);
    });

    it('starts empty when the stored value is corrupted', () => {
      localStorage.setItem(STORAGE_KEY, '{not json');
      expect(hydrate()).toEqual([CollectionsStorageActions.hydrated({ collections: [] })]);
    });
  });

  describe('persistCollections', () => {
    it('saves the current collections after a change', () => {
      const collection = createCollection('Favorites', '');
      const store = TestBed.inject(MockStore);
      store.overrideSelector(collectionsFeature.selectAll, [collection]);
      actions$ = of(CollectionsPageActions.deleted({ collectionId: 'other' }));

      persistCollections(TestBed.inject(Actions), store).subscribe();

      expect(JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]')).toEqual([collection]);
    });
  });
});
