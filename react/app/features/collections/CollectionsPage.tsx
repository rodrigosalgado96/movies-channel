import { Link } from 'react-router'
import buttons from '~/shared/buttons.module.css'
import { useAppSelector } from '~/store/hooks'
import styles from './CollectionsPage.module.css'
import { selectCollections, selectCollectionsHydrated } from './collectionsSlice'
import { formatMovieCount } from './formatMovieCount'

export function CollectionsPage() {
  const collections = useAppSelector(selectCollections)
  const hydrated = useAppSelector(selectCollectionsHydrated)

  return (
    <>
      <div className={styles.header}>
        <h1>Your Collections</h1>
        <Link className={buttons.primary} to="/collections/create">
          New collection
        </Link>
      </div>

      {!hydrated ? (
        <p className={styles.message}>Loading…</p>
      ) : collections.length === 0 ? (
        <p className={styles.message}>No collections yet.</p>
      ) : (
        <ul className={styles.list}>
          {collections.map(({ id, title, description, movieIds }) => (
            <li key={id} className={styles.item}>
              <Link className={styles.link} to={`/collections/${id}`}>
                <h2 className={styles.title}>{title}</h2>
                {description && <p className={styles.description}>{description}</p>}
                <p className={styles.count}>{formatMovieCount(movieIds.length)}</p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}
