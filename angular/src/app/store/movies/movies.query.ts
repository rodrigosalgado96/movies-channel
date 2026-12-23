export const MIN_SEARCH_LENGTH = 3;

/** What the effect should fetch: an empty filter means "popular movies". */
export interface MoviesQuery {
  filter: string;
  page: number;
}

/** Filters shorter than the minimum fall back to the popular list. */
export function toQuery(rawFilter: string, page: number): MoviesQuery {
  const trimmed = rawFilter.trim();
  return { filter: trimmed.length >= MIN_SEARCH_LENGTH ? trimmed.toLowerCase() : '', page };
}

export function queryKey({ filter, page }: MoviesQuery): string {
  return filter ? `search:${filter}:${page}` : `popular:${page}`;
}
