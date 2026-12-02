import styles from './Form.module.css'

/** Figma "Number of guests to cater" − 80 + control. */
export default function Stepper({ label, value, onChange, min = 0, max = 999, step = 1 }) {
  const set = (v) => onChange(Math.min(max, Math.max(min, v)))
  return (
    <div className={styles.stepper} role="group" aria-label={label}>
      <span className={styles.stepperLabel}>{label}</span>
      <div className={styles.stepperControls}>
        <button
          type="button"
          className={styles.stepperMinus}
          onClick={() => set(value - step)}
          disabled={value <= min}
          aria-label={`Decrease ${label.toLowerCase()}`}
        >
          −
        </button>
        <output className={styles.stepperValue} aria-live="polite">
          {value}
        </output>
        <button
          type="button"
          className={styles.stepperPlus}
          onClick={() => set(value + step)}
          disabled={value >= max}
          aria-label={`Increase ${label.toLowerCase()}`}
        >
          +
        </button>
      </div>
    </div>
  )
}
