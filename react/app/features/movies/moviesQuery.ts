export const MIN_SEARCH_LENGTH = 3

/** TMDB reports more pages than this, but answers with an error past page 500. */
export const MAX_PAGE = 500

/** What to fetch: an empty filter means "popular movies". */
export interface MoviesQuery {
  filter: string
  page: number
}

/** Filters shorter than the minimum fall back to the popular list. */
export function toQuery(rawFilter: string, page: number): MoviesQuery {
  const filter = rawFilter.trim().toLowerCase()
  return { filter: filter.length >= MIN_SEARCH_LENGTH ? filter : '', page }
}
