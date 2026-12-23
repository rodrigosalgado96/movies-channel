import { inject } from '@angular/core';
import { Actions, createEffect, ofType, ROOT_EFFECTS_INIT } from '@ngrx/effects';
import { concatLatestFrom } from '@ngrx/operators';
import { Store } from '@ngrx/store';
import { map, tap } from 'rxjs';
import { UserCollection } from '../../shared/models/user.models';
import { CollectionsPageActions, CollectionsStorageActions } from './collections.actions';
import { collectionsFeature } from './collections.reducer';

const STORAGE_KEY = 'user:collections';

export const hydrateCollections = createEffect(
  (actions$ = inject(Actions)) =>
    actions$.pipe(
      ofType(ROOT_EFFECTS_INIT),
      map(() => CollectionsStorageActions.hydrated({ collections: readStorage() })),
    ),
  { functional: true },
);

export const persistCollections = createEffect(
  (actions$ = inject(Actions), store = inject(Store)) =>
    actions$.pipe(
      ofType(
        CollectionsPageActions.created,
        CollectionsPageActions.moviesAdded,
        CollectionsPageActions.movieRemoved,
        CollectionsPageActions.deleted,
      ),
      concatLatestFrom(() => store.select(collectionsFeature.selectAll)),
      tap(([, collections]) => writeStorage(collections)),
    ),
  { functional: true, dispatch: false },
);

function readStorage(): UserCollection[] {
  try {
    if (typeof localStorage !== 'undefined') {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed: unknown = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed as UserCollection[];
    }
  } catch {
    // ignore corrupted storage
  }
  return [];
}

function writeStorage(collections: UserCollection[]): void {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(collections));
    }
  } catch {
    // ignore quota / unavailable storage
  }
}
