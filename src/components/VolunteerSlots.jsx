import { useState } from 'react'
import Button from './form/Button.jsx'
import { Alert } from './form/FormCard.jsx'
import WeekCalendar from './calendar/WeekCalendar.jsx'
import { useAsync } from '../hooks/useAsync.js'
import { getWeek } from '../services/slots.js'
import styles from './VolunteerSlots.module.css'

/**
 * Shared volunteer availability card (Figma Teach-Availability, Drive-Availability, Care-Provide-Slots).
 * Volunteers pick several open slots (REQ-2-4). `onSubmit(ids, week)` may throw a ServiceError.
 */
export default function VolunteerSlots({ title, subtitle, service, careType, legend, statusText, submitLabel = 'Submit', onSubmit, children, initialSelected = [] }) {
  const [offset, setOffset] = useState(0)
  const [selected, setSelected] = useState(initialSelected)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const week = useAsync(() => getWeek({ service, careType, offset, viewer: 'volunteer' }), [service, careType, offset])

  const submit = async () => {
    if (!selected.length) {
      setError('Pick at least one time you can cover.')
      return
    }
    setBusy(true)
    setError('')
    try {
      await onSubmit(selected)
    } catch (err) {
      setError(err.message)
      setBusy(false)
    }
  }

  return (
    <section className={styles.card} aria-labelledby="volunteer-slots-title">
      <header className={styles.header}>
        <h1 id="volunteer-slots-title" className={styles.title}>
          {title}
        </h1>
        {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
      </header>
      {children}
      {error && <Alert>{error}</Alert>}
      <WeekCalendar
        week={week.data}
        loading={week.loading}
        error={week.error}
        onRetry={week.reload}
        mode="multi"
        selected={selected}
        onSelectionChange={(ids) => {
          setSelected(ids)
          setError('')
        }}
        onWeekChange={setOffset}
        legend={legend}
        statusText={statusText}
        emptyMessage="Every time this week is already covered. Try the next week."
      />
      <p className={styles.count} aria-live="polite">
        {selected.length ? `${selected.length} time${selected.length === 1 ? '' : 's'} selected` : 'No times selected yet'}
      </p>
      <div className={styles.actions}>
        <Button onClick={submit} loading={busy}>
          {submitLabel}
        </Button>
      </div>
    </section>
  )
}
