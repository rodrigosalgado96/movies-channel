import { useLocation, useNavigate } from 'react-router'

/** Navigation state that <MovieLink> attaches: the previous history entry is the page behind the modal. */
export const OPENED_FROM_APP = { openedFromApp: true }

/** Closes the modal by returning to the page behind it, even when it was opened from a direct link. */
export function useCloseToParent() {
  const navigate = useNavigate()
  const state: unknown = useLocation().state
  const openedFromApp = typeof state === 'object' && state !== null && 'openedFromApp' in state

  return () => {
    if (openedFromApp) navigate(-1)
    // Going back here could leave the site, so replace the entry with the parent route.
    else navigate('..', { replace: true, preventScrollReset: true })
  }
}
