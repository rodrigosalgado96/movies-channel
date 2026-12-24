import { useId, useState } from 'react'
import buttons from '~/shared/buttons.module.css'
import { Modal } from '~/shared/Modal'
import styles from './DeleteCollection.module.css'

interface DeleteCollectionProps {
  title: string
  onDelete: () => void
}

/** Asks for confirmation, because a deleted collection cannot be recovered. */
export function DeleteCollection({ title, onDelete }: DeleteCollectionProps) {
  const titleId = useId()
  const [isOpen, setIsOpen] = useState(false)
  const close = () => setIsOpen(false)

  return (
    <>
      <button
        type="button"
        className={styles.open}
        aria-haspopup="dialog"
        onClick={() => setIsOpen(true)}
      >
        Delete collection
      </button>

      {isOpen && (
        <Modal labelledBy={titleId} onClose={close} className={styles.dialog}>
          <div className={styles.content}>
            <h2 id={titleId}>Delete “{title}”?</h2>
            <p>This cannot be undone.</p>
            {/* Cancel comes first because the dialog focuses its first button. */}
            <div className={styles.actions}>
              <button type="button" className={buttons.secondary} onClick={close}>
                Cancel
              </button>
              <button type="button" className={buttons.danger} onClick={onDelete}>
                Delete
              </button>
            </div>
          </div>
        </Modal>
      )}
    </>
  )
}
