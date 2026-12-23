import { createActionGroup, emptyProps, props } from '@ngrx/store';
import { GetAllMoviesResponse } from '../../shared/models/movies.models';
import { MoviesQuery } from './movies.query';

export const MoviesPageActions = createActionGroup({
  source: 'Movies Page',
  events: {
    Opened: emptyProps(),
    'Filter Changed': props<{ filter: string }>(),
    'Page Changed': props<{ page: number }>(),
    'Toggle Selection': props<{ id: number }>(),
    'Clear Selection': emptyProps(),
  },
});

export const MoviesApiActions = createActionGroup({
  source: 'Movies API',
  events: {
    'Load Success': props<{ query: MoviesQuery; response: GetAllMoviesResponse }>(),
    'Load Failure': props<{ error: string }>(),
  },
});

export const MoviesCacheActions = createActionGroup({
  source: 'Movies Cache',
  events: {
    Hit: props<{ query: MoviesQuery }>(),
  },
});
