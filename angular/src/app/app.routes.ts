import { Routes } from '@angular/router';
import { movieDetailsResolver } from './modules/movie-details/movie-details.resolver';
import { moviesListResolver } from './modules/movies-list/movies-list.resolver';

export const routes: Routes = [
  {
    path: 'collections',
    children: [
      {
        path: '',
        loadComponent: () =>
          import('./modules/user-collections/user-collections.component').then(
            (m) => m.UserCollectionsComponent,
          ),
      },
      {
        path: 'create',
        loadComponent: () =>
          import(
            './modules/user-collections/create-collection/create-collection.component'
          ).then((m) => m.CreateCollectionComponent),
      },
      {
        path: ':collectionId',
        loadComponent: () =>
          import(
            './modules/user-collections/collection-details/collection-details.component'
          ).then((m) => m.CollectionDetailsComponent),
        children: [
          {
            path: ':movieId',
            loadComponent: () =>
              import('./modules/movie-details/movie-details.component').then(
                (m) => m.MovieDetailsComponent,
              ),
            resolve: { movie: movieDetailsResolver },
          },
        ],
      },
    ],
  },
  {
    path: '',
    loadComponent: () =>
      import('./modules/movies-list/movies-list.component').then(
        (m) => m.MoviesListComponent,
      ),
    resolve: { moviesLoaded: moviesListResolver },
    children: [
      {
        path: ':movieId',
        loadComponent: () =>
          import('./modules/movie-details/movie-details.component').then(
            (m) => m.MovieDetailsComponent,
          ),
        resolve: { movie: movieDetailsResolver },
      },
    ],
  },
];
