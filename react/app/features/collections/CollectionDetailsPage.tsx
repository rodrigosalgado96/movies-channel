import { useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import { BackLink } from '~/shared/BackLink'
import { useAppDispatch, useAppSelector } from '~/store/hooks'
import styles from './CollectionDetailsPage.module.css'
import { CollectionMovie } from './CollectionMovie'
import {
  collectionDeleted,
  movieRemoved,
  selectCollectionById,
  selectCollectionsHydrated,
} from './collectionsSlice'
import { DeleteCollection } from './DeleteCollection'

export function CollectionDetailsPage({ collectionId }: { collectionId: string }) {
  const dispatch = useAppDispatch()
  const collection = useAppSelector((state) => selectCollectionById(state, collectionId))
  const hydrated = useAppSelector(selectCollectionsHydrated)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const navigate = useNavigate()
  const [isDeleted, setIsDeleted] = useState(false)

  function remove(movieId: number) {
    dispatch(movieRemoved({ collectionId, movieId }))
    // The clicked button is about to disappear; without this, keyboard users lose their place.
    headingRef.current?.focus()
  }

  function deleteCollection() {
    setIsDeleted(true)
    dispatch(collectionDeleted({ collectionId }))
    void navigate('/collections', { replace: true })
  }

  // The next page takes a moment to appear; without this, "Collection not found" would flash.
  if (isDeleted) return null

  return (
    <>
      <div className={styles.header}>
        <div className={styles.headerRow}>
          <BackLink to="/collections">Back to collections</BackLink>
          <h1 ref={headingRef} tabIndex={-1}>
            {collection?.title ?? (hydrated ? 'Collection not found' : 'Collection')}
          </h1>
        </div>
        {collection?.description && <p className={styles.description}>{collection.description}</p>}
        {collection && <DeleteCollection title={collection.title} onDelete={deleteCollection} />}
      </div>

      {!hydrated ? (
        <p className={styles.message}>Loading…</p>
      ) : !collection ? (
        <p className={styles.message}>This collection does not exist in this browser.</p>
      ) : collection.movieIds.length === 0 ? (
        <p className={styles.message}>No movies in this collection.</p>
      ) : (
        <ul className={styles.movies} aria-label="Movies in this collection">
          {collection.movieIds.map((movieId) => (
            <CollectionMovie
              key={movieId}
              movieId={movieId}
              to={`/collections/${collectionId}/${movieId}`}
              onRemove={() => remove(movieId)}
            />
          ))}
        </ul>
      )}
    </>
  )
}
