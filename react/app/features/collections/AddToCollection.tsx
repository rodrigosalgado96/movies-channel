import { useEffect, useRef, useState } from 'react'
import { selectSelectedIds } from '~/features/movies/moviesSlice'
import { useAppDispatch, useAppSelector } from '~/store/hooks'
import styles from './AddToCollection.module.css'
import { AddToCollectionDialog } from './AddToCollectionDialog'
import { moviesAdded, type UserCollection } from './collectionsSlice'
import { formatMovieCount } from './formatMovieCount'

/** The "Add to collection" button, its dialog and the confirmation message. */
export function AddToCollection() {
  const dispatch = useAppDispatch()
  const movieIds = useAppSelector(selectSelectedIds)
  const [isOpen, setIsOpen] = useState(false)
  const [message, setMessage] = useState('')
  const messageRef = useRef<HTMLParagraphElement>(null)

  // The button disappears after adding, so the focus moves to the message that takes its place.
  useEffect(() => {
    if (message) messageRef.current?.focus()
  }, [message])

  function add(collection: UserCollection) {
    // One action, two slices: collectionsSlice adds the movies and moviesSlice clears the selection.
    dispatch(moviesAdded({ collectionId: collection.id, movieIds }))
    setIsOpen(false)
    setMessage(`Added ${formatMovieCount(movieIds.length)} to ${collection.title}.`)
  }

  function open() {
    setMessage('')
    setIsOpen(true)
  }

  if (movieIds.length === 0) {
    return message ? (
      <p ref={messageRef} className={styles.message} tabIndex={-1}>
        {message}
      </p>
    ) : null
  }

  return (
    <>
      <button type="button" className={styles.open} aria-haspopup="dialog" onClick={open}>
        Add to collection ({movieIds.length})
      </button>
      {isOpen && <AddToCollectionDialog onAdd={add} onClose={() => setIsOpen(false)} />}
    </>
  )
}
