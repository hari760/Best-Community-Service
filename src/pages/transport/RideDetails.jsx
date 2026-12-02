import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import BackButton from '../../components/BackButton.jsx'
import Button from '../../components/form/Button.jsx'
import Field from '../../components/form/Field.jsx'
import SegmentedToggle from '../../components/form/SegmentedToggle.jsx'
import { Alert } from '../../components/form/FormCard.jsx'
import WeekCalendar from '../../components/calendar/WeekCalendar.jsx'
import { useAsync } from '../../hooks/useAsync.js'
import { getWeek } from '../../services/slots.js'
import { rideTotal } from '../../services/pricing.js'
import { PRICES } from '../../services/seed.js'
import { formatHour, shortDate } from '../../services/dates.js'
import layout from '../../styles/BookingLayout.module.css'

const LAST_RETURN_HOUR = 18 // ride service ends at 6 PM (last Figma window is 4–6 PM)

function quarterHours(from, to) {
  const out = []
  for (let h = from; h <= to + 1e-9; h += 0.25) out.push(h)
  return out
}

/** Figma Ride-Details (37:4959): pickup slot, trip details and ride summary. REQ-5-2..5-4. */
export default function RideDetails() {
  const navigate = useNavigate()
  const [offset, setOffset] = useState(0)
  const [selected, setSelected] = useState([])
  const [slot, setSlot] = useState(null)
  const [trip, setTrip] = useState({ type: 'round', pickup: '', dropoff: '', time: '', returnTime: '', passengers: '1', notes: '' })
  const [errors, setErrors] = useState({})
  const week = useAsync(() => getWeek({ service: 'rides', offset }), [offset])

  const roundTrip = trip.type === 'round'
  const pickupOptions = slot ? quarterHours(slot.start, slot.end - 0.25) : []
  const returnOptions = trip.time ? quarterHours(Number(trip.time) + 1, LAST_RETURN_HOUR) : []

  const set = (name) => (e) => {
    const value = e.target.value
    setTrip((t) => ({ ...t, [name]: value, ...(name === 'time' ? { returnTime: '' } : {}) }))
    setErrors((er) => ({ ...er, [name]: undefined }))
  }

  const onSelectionChange = (ids) => {
    setSelected(ids)
    const s = week.data?.days.flatMap((d) => d.slots).find((x) => x.id === ids[0]) ?? null
    setSlot(s)
    setTrip((t) => ({ ...t, time: s ? String(s.start) : '', returnTime: '' }))
    setErrors((er) => ({ ...er, slot: undefined, time: undefined }))
  }

  const onContinue = (e) => {
    e.preventDefault()
    const found = {}
    if (!slot) found.slot = 'Choose a pickup time on the calendar.'
    if (!trip.pickup.trim()) found.pickup = 'Enter the pickup address.'
    if (!trip.dropoff.trim()) found.dropoff = 'Enter the drop-off address.'
    if (slot && !trip.time) found.time = 'Choose a pickup time.'
    if (roundTrip && !trip.returnTime) found.returnTime = 'Choose a return pickup time.'
    setErrors(found)
    if (Object.keys(found).length) {
      if (found.slot) document.getElementById('pickup-heading')?.scrollIntoView?.({ behavior: 'smooth' })
      else e.currentTarget.querySelector(`[name="${Object.keys(found)[0]}"]`)?.focus()
      return
    }
    navigate('/transport/ride/checkout', {
      state: {
        draft: {
          slot,
          roundTrip,
          pickup: trip.pickup.trim(),
          dropoff: trip.dropoff.trim(),
          time: Number(trip.time),
          returnTime: roundTrip ? Number(trip.returnTime) : null,
          passengers: Number(trip.passengers),
          notes: trip.notes.trim(),
          total: rideTotal(roundTrip),
        },
      },
    })
  }

  return (
    <div className={layout.page}>
      <BackButton fallback="/transport/services" />
      <div className={layout.columns}>
        <form className={layout.main} noValidate onSubmit={onContinue}>
          <section className={layout.card} aria-labelledby="pickup-heading">
            <h1 id="pickup-heading" className={layout.cardTitle}>
              Choose a pickup time
            </h1>
            {errors.slot && <Alert>{errors.slot}</Alert>}
            <WeekCalendar
              week={week.data}
              loading={week.loading}
              error={week.error}
              onRetry={week.reload}
              selected={selected}
              onSelectionChange={onSelectionChange}
              onWeekChange={(o) => {
                setOffset(o)
                onSelectionChange([])
              }}
              startHour={8}
              endHour={18}
              emptyMessage="No rides with a volunteer driver this week. Try the next week."
            />
          </section>

          <section className={layout.card} aria-labelledby="trip-heading">
            <h2 id="trip-heading" className={layout.cardTitle}>
              Trip details
            </h2>
            <SegmentedToggle
              label="Trip type"
              value={trip.type}
              onChange={(type) => setTrip((t) => ({ ...t, type, returnTime: '' }))}
              options={[
                { value: 'oneway', label: 'One-way' },
                { value: 'round', label: 'Round trip' },
              ]}
            />
            <Field label="Pickup address" name="pickup" placeholder="e.g. 42 Elm Street, Apt 3B" autoComplete="street-address" value={trip.pickup} onChange={set('pickup')} error={errors.pickup} />
            <Field label="Drop-off address" name="dropoff" placeholder="e.g. General Hospital · 900 Main St" value={trip.dropoff} onChange={set('dropoff')} error={errors.dropoff} />
            <div className={layout.row}>
              <Field
                label="Pickup time"
                as="select"
                name="time"
                value={trip.time}
                onChange={set('time')}
                error={errors.time}
                disabled={!slot}
                options={[{ value: '', label: slot ? 'Choose…' : 'Pick a slot first' }, ...pickupOptions.map((h) => ({ value: String(h), label: formatHour(h) }))]}
              />
              {roundTrip && (
                <Field
                  label="Return pickup time"
                  as="select"
                  name="returnTime"
                  value={trip.returnTime}
                  onChange={set('returnTime')}
                  error={errors.returnTime}
                  disabled={!trip.time}
                  options={[{ value: '', label: trip.time ? 'Choose…' : 'Choose pickup first' }, ...returnOptions.map((h) => ({ value: String(h), label: formatHour(h) }))]}
                />
              )}
              <Field label="Passengers" as="select" name="passengers" value={trip.passengers} onChange={set('passengers')} options={[1, 2, 3, 4].map((n) => ({ value: String(n), label: String(n) }))} />
            </div>
            <Field label="Notes for your driver (optional)" name="notes" placeholder="e.g. please call when outside; I use a walker" value={trip.notes} onChange={set('notes')} hint="Mention mobility aids or anything the driver should know." />
          </section>

          <div className={layout.continueRow}>
            <Button type="submit" size="lg">
              Continue
            </Button>
          </div>
        </form>

        <aside className={layout.sidebar} aria-labelledby="ride-summary-heading">
          <h2 id="ride-summary-heading" className={layout.sideTitle}>
            Ride Summary
          </h2>
          <dl className={layout.summaryList} aria-live="polite">
            <div>
              <dt>Date</dt>
              <dd>{slot ? shortDate(slot.date) : '—'}</dd>
            </div>
            <div>
              <dt>Pickup</dt>
              <dd>{trip.time ? formatHour(Number(trip.time)) : '—'}</dd>
            </div>
            {roundTrip && (
              <div>
                <dt>Return</dt>
                <dd>{trip.returnTime ? formatHour(Number(trip.returnTime)) : '—'}</dd>
              </div>
            )}
            <div>
              <dt>Trip</dt>
              <dd>{roundTrip ? 'Round trip' : 'One-way'}</dd>
            </div>
            <div className={layout.divider} />
            <div>
              <dt>Outbound ride</dt>
              <dd>${PRICES.rideLeg}</dd>
            </div>
            {roundTrip && (
              <div>
                <dt>Return ride</dt>
                <dd>${PRICES.rideLeg}</dd>
              </div>
            )}
          </dl>
          <p className={layout.total}>
            {rideTotal(roundTrip)}
            <span>USD</span>
          </p>
        </aside>
      </div>
    </div>
  )
}
