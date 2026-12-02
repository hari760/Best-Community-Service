import { Link } from 'react-router-dom'
import styles from './Button.module.css'

/**
 * Figma pill buttons.
 * variant: 'primary' (red, Continue/Next/Submit) | 'blue' | 'green' | 'purple' | 'outline'
 * Pass `to` to render a router link instead of a button.
 */
export default function Button({ variant = 'primary', size = 'md', to, loading = false, children, className = '', ...rest }) {
  const classes = `${styles.button} ${styles[variant]} ${styles[size]} ${className}`
  if (to) {
    return (
      <Link to={to} className={classes} {...rest}>
        {children}
      </Link>
    )
  }
  return (
    <button
      type="button"
      className={classes}
      aria-busy={loading || undefined}
      {...rest}
      disabled={rest.disabled || loading}
    >
      {loading ? 'Please wait…' : children}
    </button>
  )
}
