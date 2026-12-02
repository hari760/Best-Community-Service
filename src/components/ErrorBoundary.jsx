import { Component } from 'react'
import styles from '../pages/StatusPage.module.css'

/**
 * Last-resort error screen: if a page crashes, show a friendly message inside the
 * normal layout instead of a blank page. Resets when the route changes (resetKey).
 */
export default class ErrorBoundary extends Component {
  state = { error: null, key: this.props.resetKey }

  static getDerivedStateFromError(error) {
    return { error }
  }

  static getDerivedStateFromProps(props, state) {
    return props.resetKey !== state.key ? { error: null, key: props.resetKey } : null
  }

  componentDidCatch(error) {
    console.error('Page crashed:', error)
  }

  render() {
    if (!this.state.error) return this.props.children
    return (
      <section className={styles.card} role="alert">
        <h1 className={styles.title}>Something went wrong</h1>
        <p className={styles.message}>
          This page hit an unexpected problem. Your bookings are safe. Try going back home, or use “Reset demo
          data” in the footer if it keeps happening.
        </p>
        <a href="/" className={styles.home}>
          Back to home
        </a>
      </section>
    )
  }
}
