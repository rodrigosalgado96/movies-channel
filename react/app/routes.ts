import { index, prefix, route, type RouteConfig } from '@react-router/dev/routes'

export default [
  route('api/movies', 'routes/api/movies.ts'),
  route('api/movies/:movieId', 'routes/api/movie-details.ts'),
  route('api/movies/:movieId/rating', 'routes/api/movie-rating.ts'),
  ...prefix('collections', [
    index('routes/collections.tsx'),
    route('create', 'routes/create-collection.tsx'),
    route(':collectionId', 'routes/collection-details.tsx', [
      route(':movieId', 'routes/movie-details.tsx', { id: 'collection-movie' }),
    ]),
  ]),
  route('/', 'routes/movies.tsx', [
    route(':movieId', 'routes/movie-details.tsx', { id: 'list-movie' }),
  ]),
] satisfies RouteConfig
