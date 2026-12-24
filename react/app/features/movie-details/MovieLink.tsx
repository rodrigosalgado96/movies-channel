import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { OPENED_FROM_APP } from './useCloseToParent'

interface MovieLinkProps {
  to: string
  className?: string
  children: ReactNode
}

/** Opens the movie details over the current page, which keeps its scroll position. */
export function MovieLink({ to, className, children }: MovieLinkProps) {
  return (
    <Link to={to} className={className} state={OPENED_FROM_APP} preventScrollReset>
      {children}
    </Link>
  )
}
