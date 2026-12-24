/** Reads a movie id from the URL. Returns null for anything that is not a positive integer. */
export function parseMovieId(param: string | undefined): number | null {
  const id = Number(param)
  return Number.isInteger(id) && id > 0 ? id : null
}
