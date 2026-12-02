import { useId } from 'react'
import chevronDown from '../../assets/icons/chevron-down.svg'
import styles from './Form.module.css'

/**
 * Figma "Input/*": label above a grey field. Errors show inline under the field (REQ-2-8),
 * and are linked to the input with aria-describedby so screen readers read them.
 * as: 'input' | 'textarea' | 'select'
 */
export default function Field({ label, error, hint, as = 'input', options = [], className = '', ...inputProps }) {
  const id = useId()
  const errorId = `${id}-error`
  const hintId = `${id}-hint`
  const describedBy = [error && errorId, hint && hintId].filter(Boolean).join(' ') || undefined
  const common = {
    id,
    'aria-invalid': error ? true : undefined,
    'aria-describedby': describedBy,
    className: `${styles.control} ${error ? styles.invalid : ''}`,
    ...inputProps,
  }

  return (
    <div className={`${styles.field} ${className}`}>
      <label htmlFor={id} className={styles.label}>
        {label}
      </label>
      {as === 'textarea' && <textarea rows={3} {...common} />}
      {as === 'select' && (
        <div className={styles.selectWrap}>
          <select {...common}>
            {options.map((o) => (
              <option key={o.value} value={o.value} disabled={o.disabled}>
                {o.label}
              </option>
            ))}
          </select>
          <img src={chevronDown} alt="" width="14" height="14" className={styles.chevron} />
        </div>
      )}
      {as === 'input' && <input {...common} />}
      {hint && !error && (
        <p id={hintId} className={styles.hint}>
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} className={styles.error}>
          {error}
        </p>
      )}
    </div>
  )
}
