// TMDB accepts ratings from 0.5 to 10, in steps of 0.5.
export const MIN_RATING = 0.5
export const MAX_RATING = 10
export const RATING_STEP = 0.5

export function isValidRating(value: unknown): value is number {
  return (
    typeof value === 'number' &&
    value >= MIN_RATING &&
    value <= MAX_RATING &&
    Number.isInteger(value / RATING_STEP)
  )
}
