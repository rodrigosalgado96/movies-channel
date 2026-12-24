import { useEffect, useState } from 'react'
import { useAppDispatch, useAppSelector } from '~/store/hooks'
import { filterChanged, selectFilter } from './moviesSlice'
import styles from './SearchBox.module.css'

const SEARCH_DEBOUNCE_MS = 300

export function SearchBox() {
  const dispatch = useAppDispatch()
  const filter = useAppSelector(selectFilter)
  const [text, setText] = useState(filter)

  // Debounce: each keystroke cancels the previous timer, so only the last one reaches the store.
  useEffect(() => {
    if (text === filter) return
    const timer = setTimeout(() => dispatch(filterChanged(text)), SEARCH_DEBOUNCE_MS)
    return () => clearTimeout(timer)
  }, [text, filter, dispatch])

  return (
    <div className={styles.search}>
      <input
        type="search"
        inputMode="search"
        aria-label="Search movies"
        placeholder="Type to search (min 3 chars)…"
        autoComplete="off"
        spellCheck={false}
        value={text}
        onChange={(event) => setText(event.target.value)}
      />
    </div>
  )
}
