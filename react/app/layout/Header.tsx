import { Link, NavLink } from 'react-router'
import styles from './Header.module.css'

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  isActive ? styles.active : undefined

export function Header() {
  return (
    <div className={styles.wrapper}>
      <a className={styles.skipLink} href="#main-content">
        Skip to main content
      </a>

      <header className={styles.header}>
        <div className={styles.container}>
          <Link className={styles.brand} to="/" aria-label="Movies Channel home">
            <img className={styles.brandLogo} src="/favicon.svg" alt="" width="28" height="28" />
            <span>Movies Channel</span>
          </Link>

          <nav className={styles.nav} aria-label="Primary">
            <NavLink to="/" end className={navLinkClass}>
              Movies
            </NavLink>
            <NavLink to="/collections" className={navLinkClass}>
              Collections
            </NavLink>
          </nav>
        </div>
      </header>
    </div>
  )
}
