import { useId, useState, type SubmitEvent } from 'react'
import { Link } from 'react-router'
import buttons from '~/shared/buttons.module.css'
import { Modal } from '~/shared/Modal'
import { useAppSelector } from '~/store/hooks'
import styles from './AddToCollection.module.css'
import { selectCollections, type UserCollection } from './collectionsSlice'

interface AddToCollectionDialogProps {
  onAdd: (collection: UserCollection) => void
  onClose: () => void
}

export function AddToCollectionDialog({ onAdd, onClose }: AddToCollectionDialogProps) {
  const titleId = useId()
  const collections = useAppSelector(selectCollections)
  const [chosenId, setChosenId] = useState<string | null>(null)
  const chosen = collections.find(({ id }) => id === chosenId)

  function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    if (chosen) onAdd(chosen)
  }

  const cancelButton = (
    <button type="button" className={buttons.secondary} onClick={onClose}>
      Cancel
    </button>
  )

  return (
    <Modal labelledBy={titleId} onClose={onClose} className={styles.dialog}>
      <div className={styles.content}>
        <h2 id={titleId}>Add to collection</h2>

        {collections.length === 0 ? (
          <>
            <p>No collections yet.</p>
            <div className={styles.actions}>
              <Link className={buttons.primary} to="/collections/create">
                Create a collection
              </Link>
              {cancelButton}
            </div>
          </>
        ) : (
          <form onSubmit={submit}>
            <fieldset className={styles.options}>
              <legend className="sr-only">Choose a collection</legend>
              {collections.map(({ id, title, description }) => (
                <label key={id} className={styles.option}>
                  <input
                    type="radio"
                    name="collection"
                    value={id}
                    checked={id === chosenId}
                    onChange={() => setChosenId(id)}
                  />
                  <span className={styles.label}>
                    <span className={styles.title}>{title}</span>
                    {description && <span className={styles.description}>{description}</span>}
                  </span>
                </label>
              ))}
            </fieldset>
            <div className={styles.actions}>
              <button type="submit" className={buttons.primary} disabled={!chosen}>
                Add
              </button>
              {cancelButton}
            </div>
          </form>
        )}
      </div>
    </Modal>
  )
}
