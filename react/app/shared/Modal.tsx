import { useLayoutEffect, useRef, type MouseEvent, type ReactNode } from 'react'
import styles from './Modal.module.css'

interface ModalProps {
  /** Id of the element that titles the dialog. */
  labelledBy: string
  onClose: () => void
  className?: string
  children: ReactNode
}

/**
 * Native <dialog>. With `showModal()` the browser keeps the focus inside, closes on Escape
 * and gives the focus back to the element that opened it.
 */
export function Modal({ labelledBy, onClose, className = '', children }: ModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)

  // A layout effect cleans up before the element leaves the page, so `close()` can restore the focus.
  useLayoutEffect(() => {
    const dialog = dialogRef.current
    dialog?.showModal()
    return () => dialog?.close()
  }, [])

  // The content covers the whole dialog, so only a click on the backdrop targets the dialog itself.
  function closeOnBackdrop(event: MouseEvent<HTMLDialogElement>) {
    if (event.target === event.currentTarget) onClose()
  }

  return (
    <dialog
      ref={dialogRef}
      className={`${styles.modal} ${className}`}
      aria-labelledby={labelledBy}
      onCancel={onClose}
      onClick={closeOnBackdrop}
    >
      <div>{children}</div>
    </dialog>
  )
}
