import { Link } from 'react-router-dom'
import BackButton from '../components/BackButton.jsx'
import styles from './StatusPage.module.css'

/** Simple centred card used for "not found" and for routes still being built. */
export default function StatusPage({ title, message, showBack = true }) {
  return (
    <>
      {showBack && <BackButton />}
      <section className={styles.card}>
        <h1 className={styles.title}>{title}</h1>
        <p className={styles.message}>{message}</p>
        <Link to="/" className={styles.home}>
          Back to home
        </Link>
      </section>
    </>
  )
}

export function NotFound() {
  return (
    <StatusPage
      title="Page not found"
      message="We couldn't find that page. It may have moved, or the link may be wrong."
    />
  )
}

export function ComingSoon({ name, wp }) {
  return (
    <StatusPage
      title={name}
      message={`This screen is still being built (${wp}). Check back after the next update.`}
    />
  )
}
