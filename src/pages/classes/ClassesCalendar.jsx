import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import BackButton from '../../components/BackButton.jsx'
import Button from '../../components/form/Button.jsx'
import { Alert } from '../../components/form/FormCard.jsx'
import WeekCalendar from '../../components/calendar/WeekCalendar.jsx'
import { useAsync } from '../../hooks/useAsync.js'
import { useAuth } from '../../auth/useAuth.js'
import { getClassWeek } from '../../services/slots.js'
import { formatHour } from '../../services/dates.js'
import styles from './Classes.module.css'

const LEGEND = [
  { status: 'spanish', label: 'Spanish' },
  { status: 'arts', label: 'Arts & crafts' },
  { status: 'painting', label: 'Painting' },
  { status: 'full', label: 'Full' },
]

/** Figma Classes-Calendar (35:1952), REQ-4-1. */
export default function ClassesCalendar() {
  const navigate = useNavigate()
  const user = useAuth()
  const [offset, setOffset] = useState(0)
  const [selected, setSelected] = useState([])
  const [error, setError] = useState('')
  const week = useAsync(() => getClassWeek({ offset, userId: user?.id }), [offset, user?.id])

  const onContinue = () => {
    if (!selected.length) {
      setError('Choose a class on the calendar first.')
      return
    }
    navigate(`/classes/session/${encodeURIComponent(selected[0])}`)
  }

  return (
    <>
      <BackButton fallback="/classes" />
      <section className={styles.calendarCard} aria-labelledby="classes-heading">
        <h1 id="classes-heading" className={styles.cardTitle}>
          Classes this week
        </h1>
        {error && <Alert>{error}</Alert>}
        <WeekCalendar
          week={week.data}
          loading={week.loading}
          error={week.error}
          onRetry={week.reload}
          selected={selected}
          onSelectionChange={(ids) => {
            setSelected(ids)
            setError('')
          }}
          onWeekChange={(o) => {
            setOffset(o)
            setSelected([])
          }}
          legend={LEGEND}
          hourPx={40}
          startHour={10}
          endHour={20}
          statusText={{ available: 'Open', full: 'Full', registered: 'Registered', past: 'Past' }}
          describe={(slot) => {
            const time = `${formatHour(slot.start)}–${formatHour(slot.end)}`
            const tail = slot.status === 'available' ? `$${slot.price}` : slot.status === 'full' ? 'Full' : slot.status === 'registered' ? 'Registered' : 'Past'
            // One-hour classes are too short for three lines (Figma "Kids Crafts").
            return slot.end - slot.start <= 1
              ? { title: slot.title, lines: [`${time} · ${tail}`] }
              : { title: slot.title, lines: [time, tail] }
          }}
          emptyMessage="No open classes this week. Try the next week."
        />
      </section>
      <div className={styles.continueRow}>
        <Button size="lg" onClick={onContinue}>
          Continue
        </Button>
      </div>
    </>
  )
}
