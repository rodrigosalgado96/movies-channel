import { describe, expect, it } from 'vitest'
import { makeStore } from '~/store/store'
import { toQuery } from './moviesQuery'
import {
  filterChanged,
  pageChanged,
  selectionToggled,
  selectQuery,
  selectSelectedIds,
} from './moviesSlice'

describe('toQuery', () => {
  it('trims and lowercases the filter, keeping inner spaces and accents', () => {
    expect(toQuery('  Star Wars ', 2)).toEqual({ filter: 'star wars', page: 2 })
    expect(toQuery('Amélie', 1).filter).toBe('amélie')
  })

  it('treats short filters as the popular list', () => {
    expect(toQuery('ab', 1).filter).toBe('')
  })
})

describe('moviesSlice', () => {
  it('goes back to page 1 when the search changes', () => {
    const store = makeStore()
    store.dispatch(pageChanged(4))
    store.dispatch(filterChanged('dune'))
    expect(selectQuery(store.getState())).toEqual({ filter: 'dune', page: 1 })
  })

  it('keeps the page while the filter is too short to search', () => {
    const store = makeStore()
    store.dispatch(pageChanged(4))
    store.dispatch(filterChanged('du'))
    expect(selectQuery(store.getState())).toEqual({ filter: '', page: 4 })
  })

  it('toggles a movie selection on and off', () => {
    const store = makeStore()
    store.dispatch(selectionToggled(1))
    store.dispatch(selectionToggled(2))
    store.dispatch(selectionToggled(1))
    expect(selectSelectedIds(store.getState())).toEqual([2])
  })
})
