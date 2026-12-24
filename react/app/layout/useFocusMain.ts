import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router'

/**
 * When the clicked link disappears with the old page, the browser drops the focus.
 * Moving it to <main> lets keyboard and screen reader users continue from the new content.
 */
export function useFocusMain() {
  const { pathname } = useLocation()
  const previousPathname = useRef(pathname)

  useEffect(() => {
    if (previousPathname.current === pathname) return
    previousPathname.current = pathname
    if (document.activeElement === document.body) {
      document.getElementById('main-content')?.focus({ preventScroll: true })
    }
  }, [pathname])
}
