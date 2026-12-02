import { DONATION_AMOUNTS } from '../../services/seed.js'
import styles from './Donations.module.css'

/** Figma "Your donation" sidebar card: preset amounts plus "Other" (REQ-7-4). */
export default function AmountPicker({ choice, otherAmount, onChoice, onOther, note, noteTone = 'muted' }) {
  return (
    <section className={styles.amountCard} aria-labelledby="amount-heading">
      <h2 id="amount-heading" className={styles.amountTitle}>
        Your donation
      </h2>
      <div className={styles.amounts} role="radiogroup" aria-label="Donation amount">
        {DONATION_AMOUNTS.map((a) => (
          <button key={a} type="button" role="radio" aria-checked={choice === String(a)} className={choice === String(a) ? styles.amountActive : styles.amount} onClick={() => onChoice(String(a))}>
            ${a}
          </button>
        ))}
        <button type="button" role="radio" aria-checked={choice === 'other'} className={`${choice === 'other' ? styles.amountActive : styles.amount} ${styles.other}`} onClick={() => onChoice('other')}>
          Other
        </button>
      </div>
      {choice === 'other' && (
        <label className={styles.otherField}>
          <span>Amount (USD)</span>
          <input type="number" min="1" step="1" inputMode="numeric" value={otherAmount} onChange={(e) => onOther(e.target.value)} autoFocus />
        </label>
      )}
      {note && <p className={noteTone === 'green' ? styles.noteGreen : styles.note}>{note}</p>}
    </section>
  )
}
