import { createEntityAdapter, EntityState } from '@ngrx/entity';
import { createFeature, createReducer, createSelector, on } from '@ngrx/store';
import { UserCollection } from '../../shared/models/user.models';
import { CollectionsPageActions, CollectionsStorageActions } from './collections.actions';

export type CollectionsState = EntityState<UserCollection>;

export const collectionsAdapter = createEntityAdapter<UserCollection>({
  sortComparer: (a, b) => b.createdAt.localeCompare(a.createdAt),
});

export const initialCollectionsState: CollectionsState = collectionsAdapter.getInitialState();

export const collectionsFeature = createFeature({
  name: 'collections',
  reducer: createReducer(
    initialCollectionsState,
    on(CollectionsStorageActions.hydrated, (state, { collections }) =>
      collectionsAdapter.setAll(collections, state),
    ),
    on(CollectionsPageActions.created, (state, { collection }) =>
      collectionsAdapter.addOne(collection, state),
    ),
    on(CollectionsPageActions.moviesAdded, (state, { collectionId, movieIds, updatedAt }) => {
      const current = state.entities[collectionId];
      if (!current) return state;
      const merged = Array.from(new Set([...current.movieIds, ...movieIds]));
      return collectionsAdapter.updateOne(
        { id: collectionId, changes: { movieIds: merged, updatedAt } },
        state,
      );
    }),
    on(CollectionsPageActions.movieRemoved, (state, { collectionId, movieId, updatedAt }) => {
      const current = state.entities[collectionId];
      if (!current) return state;
      return collectionsAdapter.updateOne(
        {
          id: collectionId,
          changes: { movieIds: current.movieIds.filter((id) => id !== movieId), updatedAt },
        },
        state,
      );
    }),
    on(CollectionsPageActions.deleted, (state, { collectionId }) =>
      collectionsAdapter.removeOne(collectionId, state),
    ),
  ),
  extraSelectors: ({ selectCollectionsState }) => {
    const { selectAll, selectEntities } = collectionsAdapter.getSelectors(selectCollectionsState);
    return { selectAll, selectEntities };
  },
});

export const selectCollectionById = (id: string) =>
  createSelector(collectionsFeature.selectEntities, (entities) => entities[id] ?? null);
