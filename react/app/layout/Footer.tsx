import styles from './Footer.module.css'

export function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={styles.container}>
        <small>© Movies Channel. All rights reserved.</small>
      </div>
    </footer>
  )
}
