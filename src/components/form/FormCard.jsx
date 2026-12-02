import styles from './Form.module.css'

/** Figma "Card/Teach-Form": white card with a title and an optional subtitle. */
export function FormCard({ title, subtitle, width = 800, children, as: Tag = 'section' }) {
  return (
    <Tag className={styles.card} style={{ width }}>
      <header className={styles.header}>
        <h1 className={styles.title}>{title}</h1>
        {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
      </header>
      {children}
    </Tag>
  )
}

/** Figma "Section/About you": bold section heading with stacked rows. */
export function FormSection({ title, children }) {
  return (
    <fieldset className={styles.section}>
      <legend className={styles.sectionTitle}>{title}</legend>
      {children}
    </fieldset>
  )
}

/** Side-by-side fields (Figma "Row"). */
export function FormRow({ children }) {
  return <div className={styles.row}>{children}</div>
}

export function FormActions({ children }) {
  return <div className={styles.actions}>{children}</div>
}

/** Form-level message, e.g. "Email or password is incorrect." */
export function Alert({ children, tone = 'error' }) {
  if (!children) return null
  return (
    <p role="alert" className={tone === 'error' ? styles.alertError : styles.alertInfo}>
      {children}
    </p>
  )
}
