const ratingFormat = new Intl.NumberFormat('en-US', {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
})

export const formatRating = (rating: number) => ratingFormat.format(rating)

const usdFormat = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
})

export const formatUsd = (amount: number) => usdFormat.format(amount)

const integerFormat = new Intl.NumberFormat('en-US')

export const formatInteger = (value: number) => integerFormat.format(value)
