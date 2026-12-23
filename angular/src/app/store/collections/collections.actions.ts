import { createActionGroup, props } from '@ngrx/store';
import { UserCollection } from '../../shared/models/user.models';

export const CollectionsPageActions = createActionGroup({
  source: 'Collections Page',
  events: {
    Created: props<{ collection: UserCollection }>(),
    'Movies Added': props<{ collectionId: string; movieIds: number[]; updatedAt: string }>(),
    'Movie Removed': props<{ collectionId: string; movieId: number; updatedAt: string }>(),
    Deleted: props<{ collectionId: string }>(),
  },
});

export const CollectionsStorageActions = createActionGroup({
  source: 'Collections Storage',
  events: {
    Hydrated: props<{ collections: UserCollection[] }>(),
  },
});
