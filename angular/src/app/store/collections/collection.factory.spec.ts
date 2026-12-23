import { createCollection } from './collection.factory';

describe('createCollection', () => {
  it('creates an empty collection with id and timestamps', () => {
    const collection = createCollection('Favorites', 'Best ones');
    expect(collection.title).toBe('Favorites');
    expect(collection.description).toBe('Best ones');
    expect(collection.movieIds).toEqual([]);
    expect(collection.id).toBeTruthy();
    expect(collection.createdAt).toBe(collection.updatedAt);
  });

  it('generates a different id each time', () => {
    expect(createCollection('a', '').id).not.toBe(createCollection('b', '').id);
  });
});
