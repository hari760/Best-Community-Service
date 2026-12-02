import successIcon from '../../assets/icons/success.svg'
import Button from '../form/Button.jsx'
import styles from './ConfirmationCard.module.css'

/**
 * Figma "Card/Confirmation" (REQ-2-7): success icon, title, reference pill,
 * detail rows and "Back to home". No Back button on confirmation pages (REQ-1-3).
 */
export default function ConfirmationCard({ title, message, refLabel = 'Booking ref:', reference, rows = [], children }) {
  return (
    <section className={styles.card} aria-labelledby="confirmation-title">
      <img src={successIcon} alt="" width="72" height="72" />
      <div className={styles.header}>
        <h1 id="confirmation-title" className={styles.title}>
          {title}
        </h1>
        {message && <p className={styles.message}>{message}</p>}
      </div>
      {reference && (
        <p className={styles.reference}>
          <span>{refLabel}</span>
          <strong>{reference}</strong>
        </p>
      )}
      {rows.length > 0 && (
        <dl className={styles.details}>
          {rows.map((row) => (
            <div key={row.label} className={styles.row}>
              <dt>{row.label}</dt>
              <dd className={row.emphasis ? styles.emphasis : undefined}>{row.value}</dd>
            </div>
          ))}
        </dl>
      )}
      {children}
      <Button variant="outline" to="/" className={styles.home}>
        Back to home
      </Button>
    </section>
  )
}
