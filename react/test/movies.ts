import type { Movie, MovieDetails, MoviesResponse } from '~/shared/movies.types'

export function makeMovie(overrides: Partial<Movie> = {}): Movie {
  return {
    adult: false,
    backdrop_path: null,
    genre_ids: [],
    id: 1,
    original_language: 'en',
    original_title: 'Dune',
    overview: 'Overview',
    popularity: 1,
    poster_path: '/dune.jpg',
    release_date: '2021-10-22',
    title: 'Dune',
    video: false,
    vote_average: 7.84,
    vote_count: 100,
    ...overrides,
  }
}

export function makeMoviesResponse(overrides: Partial<MoviesResponse> = {}): MoviesResponse {
  return { page: 1, results: [makeMovie()], total_pages: 3, total_results: 60, ...overrides }
}

export function makeMovieDetails(overrides: Partial<MovieDetails> = {}): MovieDetails {
  return {
    id: 1,
    title: 'Dune',
    overview: 'Overview',
    poster_path: '/dune.jpg',
    budget: 165000000,
    release_date: '2021-10-22',
    revenue: 407573628,
    vote_average: 7.84,
    vote_count: 12345,
    spoken_languages: [
      { english_name: 'English', iso_639_1: 'en', name: 'English' },
      { english_name: 'Mandarin', iso_639_1: 'zh', name: '普通话' },
    ],
    ...overrides,
  }
}
