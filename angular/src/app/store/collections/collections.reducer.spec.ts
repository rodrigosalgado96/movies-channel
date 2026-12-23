import { CollectionsPageActions, CollectionsStorageActions } from './collections.actions';
import { collectionsFeature, initialCollectionsState } from './collections.reducer';
import { createCollection } from './collection.factory';

const { reducer } = collectionsFeature;

describe('collections reducer', () => {
  const collection = createCollection('Favorites', 'Best ones');
  const withCollection = reducer(
    initialCollectionsState,
    CollectionsPageActions.created({ collection }),
  );

  it('adds a created collection', () => {
    expect(withCollection.ids).toEqual([collection.id]);
  });

  it('adds movies without duplicates', () => {
    const state = reducer(
      withCollection,
      CollectionsPageActions.moviesAdded({
        collectionId: collection.id,
        movieIds: [1, 2, 2],
        updatedAt: 'x',
      }),
    );
    const again = reducer(
      state,
      CollectionsPageActions.moviesAdded({
        collectionId: collection.id,
        movieIds: [2, 3],
        updatedAt: 'y',
      }),
    );
    expect(again.entities[collection.id]?.movieIds).toEqual([1, 2, 3]);
    expect(again.entities[collection.id]?.updatedAt).toBe('y');
  });

  it('removes a movie', () => {
    const state = reducer(
      withCollection,
      CollectionsPageActions.moviesAdded({
        collectionId: collection.id,
        movieIds: [1, 2],
        updatedAt: 'x',
      }),
    );
    const removed = reducer(
      state,
      CollectionsPageActions.movieRemoved({
        collectionId: collection.id,
        movieId: 1,
        updatedAt: 'y',
      }),
    );
    expect(removed.entities[collection.id]?.movieIds).toEqual([2]);
  });

  it('replaces everything on hydrate', () => {
    const other = createCollection('Other', '');
    const state = reducer(
      withCollection,
      CollectionsStorageActions.hydrated({ collections: [other] }),
    );
    expect(state.ids).toEqual([other.id]);
  });

  it('deletes a collection', () => {
    const state = reducer(
      withCollection,
      CollectionsPageActions.deleted({ collectionId: collection.id }),
    );
    expect(state.ids).toEqual([]);
  });

  it('ignores updates to a collection that does not exist', () => {
    const state = reducer(
      withCollection,
      CollectionsPageActions.moviesAdded({
        collectionId: 'missing',
        movieIds: [1],
        updatedAt: 'x',
      }),
    );
    expect(state).toBe(withCollection);
  });
});
