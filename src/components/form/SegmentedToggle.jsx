import styles from './SegmentedToggle.module.css'

/** Figma "Toggle/Care-Type": pill toggle with one selected option (radio group). */
export default function SegmentedToggle({ label, options, value, onChange }) {
  return (
    <div className={styles.toggle} role="radiogroup" aria-label={label}>
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="radio"
          aria-checked={value === o.value}
          className={value === o.value ? styles.selected : styles.option}
          onClick={() => onChange(o.value)}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}
