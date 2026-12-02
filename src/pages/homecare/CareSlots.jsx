import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import BackButton from '../../components/BackButton.jsx'
import Button from '../../components/form/Button.jsx'
import SegmentedToggle from '../../components/form/SegmentedToggle.jsx'
import { Alert } from '../../components/form/FormCard.jsx'
import WeekCalendar from '../../components/calendar/WeekCalendar.jsx'
import { useAsync } from '../../hooks/useAsync.js'
import { getWeek } from '../../services/slots.js'
import { CARE_TYPES, PRICES } from '../../services/seed.js'
import styles from './HomeCare.module.css'

/** Figma Care-Slots (60:88), REQ-6-1, REQ-6-3, REQ-6-5: only volunteer-covered visits are shown. */
export default function CareSlots() {
  const navigate = useNavigate()
  const [careType, setCareType] = useState(useLocation().state?.careType ?? 'elderly')
  const [offset, setOffset] = useState(0)
  const [selected, setSelected] = useState([])
  const [error, setError] = useState('')
  const week = useAsync(() => getWeek({ service: 'care', careType, offset }), [careType, offset])

  const onContinue = () => {
    const slot = week.data?.days.flatMap((d) => d.slots).find((s) => s.id === selected[0])
    if (!slot) {
      setError('Choose an available visit on the calendar.')
      return
    }
    navigate('/home-care/book/details', { state: { slot, careType } })
  }

  return (
    <>
      <BackButton fallback="/home-care" />
      <section className={styles.card} aria-labelledby="care-slots-heading">
        <header className={styles.header}>
          <h1 id="care-slots-heading" className={styles.title}>
            Book a home care visit
          </h1>
          <p className={styles.subtitle}>
            Choose the type of care, then pick an available 3-hour visit. Every visit is ${PRICES.careVisit}.
          </p>
        </header>
        <SegmentedToggle
          label="Type of care"
          value={careType}
          onChange={(t) => {
            setCareType(t)
            setSelected([])
            setError('')
          }}
          options={CARE_TYPES.map((c) => ({ value: c.id, label: c.label }))}
        />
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
          startHour={9}
          endHour={20}
          emptyMessage="No caregiver is available this week. Try the next week."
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
