import styles from './Loading.module.css'

/** Centred loading indicator for pages waiting on the mock service. */
export default function Loading({ label = 'Loading…' }) {
  return (
    <div className={styles.loading} role="status">
      <span className={styles.spinner} aria-hidden="true" />
      {label}
    </div>
  )
}
