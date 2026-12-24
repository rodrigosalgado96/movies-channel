import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'
import type { MoviesQuery } from '~/features/movies/moviesQuery'
import type { MovieDetails, MoviesResponse } from '~/shared/movies.types'

const isServer = typeof window === 'undefined'

/** Calls our own `/api` routes, which add the TMDB key on the server. */
export const tmdbApi = createApi({
  reducerPath: 'tmdbApi',
  baseQuery: fetchBaseQuery({ baseUrl: '/api' }),
  // Seconds an unused response stays cached. On the server each request has its own store,
  // and an expiry timer would only keep that store in memory after the response is sent.
  keepUnusedDataFor: isServer ? Infinity : 300,
  endpoints: (build) => ({
    getMovies: build.query<MoviesResponse, MoviesQuery>({
      query: ({ filter, page }) => ({
        url: 'movies',
        params: filter ? { filter, page } : { page },
      }),
    }),
    getMovieDetails: build.query<MovieDetails, number>({
      query: (movieId) => `movies/${movieId}`,
    }),
    // A query reads and caches; a mutation changes something and runs only when called.
    rateMovie: build.mutation<{ success: boolean }, { movieId: number; value: number }>({
      query: ({ movieId, value }) => ({
        url: `movies/${movieId}/rating`,
        method: 'POST',
        body: { value },
      }),
    }),
  }),
})

export const { useGetMoviesQuery, useGetMovieDetailsQuery, useRateMovieMutation } = tmdbApi
