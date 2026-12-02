import { useState } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import BackButton from '../../components/BackButton.jsx'
import Button from '../../components/form/Button.jsx'
import Field from '../../components/form/Field.jsx'
import Stepper from '../../components/form/Stepper.jsx'
import { Alert } from '../../components/form/FormCard.jsx'
import WeekCalendar from '../../components/calendar/WeekCalendar.jsx'
import { NotFound } from '../StatusPage.jsx'
import { useAsync } from '../../hooks/useAsync.js'
import { getRoom } from '../../services/rooms.js'
import { getWeek } from '../../services/slots.js'
import { addOnsTotal } from '../../services/pricing.js'
import { AMENITY_LABELS, EVENT_TYPES, PRICES, ROOM_PERIODS } from '../../services/seed.js'
import { compactRange, fromISODate, shortDate, weekStart } from '../../services/dates.js'
import { now } from '../../services/db.js'
import roomIcon from '../../assets/icons/room.svg'
import { EQUIPMENT, describeAddOns } from './roomText.js'
import styles from './Rooms.module.css'
import Loading from '../../components/Loading.jsx'

/** Week offset (0..3) for a "YYYY-MM-DD" search date, so the calendar opens on that week. */
function offsetFor(date) {
  if (!date) return 0
  const diff = Math.round((weekStart(fromISODate(date)) - weekStart(now())) / (7 * 24 * 3600 * 1000))
  return Math.max(0, Math.min(3, diff))
}

/** Figma Room-Details (35:1465). */
export default function RoomDetails() {
  const { roomId } = useParams()
  const [search] = useSearchParams()
  const navigate = useNavigate()
  const [tab, setTab] = useState('details')
  const [offset, setOffset] = useState(() => offsetFor(search.get('date')))
  const [selected, setSelected] = useState([])
  const [selectedSlot, setSelectedSlot] = useState(null)
  const [equipment, setEquipment] = useState({ chairs: false, tables: false, sound: false })
  const [cateringGuests, setCateringGuests] = useState(0)
  const [dietary, setDietary] = useState('')
  const [eventType, setEventType] = useState('')
  const [eventDetails, setEventDetails] = useState('')
  const [errors, setErrors] = useState({})

  const roomQuery = useAsync(() => getRoom(roomId), [roomId])
  const weekQuery = useAsync(() => getWeek({ service: 'room', roomId, offset }), [roomId, offset])

  if (roomQuery.error?.code === 'NOT_FOUND') return <NotFound />
  const room = roomQuery.data
  if (!room) return <Loading label="Loading room…" />

  const addOns = addOnsTotal({ equipment, cateringGuests })
  const total = (selectedSlot?.price ?? 0) + addOns
  const period = selectedSlot && ROOM_PERIODS.find((p) => p.start === selectedSlot.start)

  const onSelectionChange = (ids) => {
    setSelected(ids)
    const slot = weekQuery.data?.days.flatMap((d) => d.slots).find((s) => s.id === ids[0]) ?? null
    setSelectedSlot(slot)
    if (slot) setErrors((e) => ({ ...e, slot: undefined }))
  }

  const onContinue = () => {
    const found = {}
    if (!selectedSlot) found.slot = 'Choose an available time slot.'
    if (!eventType) found.eventType = 'Choose the type of event.'
    if (!eventDetails.trim()) found.eventDetails = 'Tell us a little about your event.'
    setErrors(found)
    if (Object.keys(found).length) {
      document.getElementById(found.slot ? 'availability-heading' : 'event-heading')?.scrollIntoView?.({ behavior: 'smooth' })
      return
    }
    navigate(`/rooms/${room.id}/checkout`, {
      state: {
        draft: {
          roomId: room.id,
          roomName: room.name,
          slot: { ...selectedSlot, label: period.label },
          equipment,
          cateringGuests,
          dietary: dietary.trim(),
          eventType,
          eventDetails: eventDetails.trim(),
          addOns,
          total,
        },
      },
    })
  }

  return (
    <div className={styles.details}>
      <BackButton fallback="/rooms" />
      <div className={styles.columns}>
        <div className={styles.detailMain}>
          <section className={styles.roomPanel} aria-labelledby="room-heading">
            <div className={styles.panelHeader}>
              <h1 id="room-heading" className={styles.listTitle}>
                Room Details
              </h1>
              <span className={styles.summaryPill}>Room summary</span>
            </div>
            <div className={styles.roomCardStatic}>
              <p className={styles.roomTop}>
                <span>{room.category}</span>
                <span className={styles.rating}>Rating: {room.rating}</span>
              </p>
              <div className={styles.roomBody}>
                <span className={styles.roomLogo}>
                  <img src={roomIcon} alt="" width="24" height="24" />
                </span>
                <h2 className={styles.roomName}>{room.name}</h2>
                <p className={styles.stat}>
                  <strong>{room.guests}</strong>
                  <span>Guests</span>
                </p>
                <p className={styles.stat}>
                  <strong>{room.sqft.toLocaleString()}</strong>
                  <span>Sq ft</span>
                </p>
                <p className={styles.available}>Available</p>
              </div>
              <div className={styles.priceBox}>
                <p className={styles.price}>
                  {room.pricePerDay}
                  <span>USD</span>
                </p>
                <p className={styles.perDay}>per day</p>
              </div>
            </div>

            <div className={styles.tabs} role="tablist" aria-label="Room information">
              {[
                ['details', 'Details'],
                ['policies', 'Policies'],
              ].map(([id, label]) => (
                <button key={id} type="button" role="tab" id={`tab-${id}`} aria-selected={tab === id} aria-controls={`panel-${id}`} className={tab === id ? styles.tabActive : styles.tab} onClick={() => setTab(id)}>
                  {label}
                </button>
              ))}
            </div>
            {tab === 'details' ? (
              <div id="panel-details" role="tabpanel" aria-labelledby="tab-details" className={styles.tabPanel}>
                <div className={styles.locationRow}>
                  <span className={styles.roomLogo}>
                    <img src={roomIcon} alt="" width="24" height="24" />
                  </span>
                  <p className={styles.location}>{room.location}</p>
                  <div className={styles.hours}>
                    <p>
                      <strong>8 AM</strong>
                      <span>Opens</span>
                    </p>
                    <p className={styles.hoursLine}>15 hrs</p>
                    <p>
                      <strong>11 PM</strong>
                      <span>Closes</span>
                    </p>
                  </div>
                </div>
                <p className={styles.amenitiesTitle}>Amenities</p>
                <ul className={styles.amenities}>
                  {room.amenities.map((a) => (
                    <li key={a}>{AMENITY_LABELS[a]}</li>
                  ))}
                </ul>
              </div>
            ) : (
              <div id="panel-policies" role="tabpanel" aria-labelledby="tab-policies" className={styles.tabPanel}>
                <ul className={styles.policies}>
                  <li>Bookings are paid in full up front. Free cancellation up to 48 hours before your event (sample policy).</li>
                  <li>Please leave the room as you found it. Decorations must not use nails or tape on walls.</li>
                  <li>Music and amplified sound must end by 10:30 PM.</li>
                  <li>Outside food is allowed only when the in-house catering add-on isn’t booked.</li>
                </ul>
              </div>
            )}
          </section>

          <section className={styles.card} aria-labelledby="availability-heading">
            <h2 id="availability-heading" className={styles.cardTitle}>
              Choose availability
            </h2>
            {errors.slot && <Alert>{errors.slot}</Alert>}
            <WeekCalendar
              week={weekQuery.data}
              loading={weekQuery.loading}
              error={weekQuery.error}
              onRetry={weekQuery.reload}
              selected={selected}
              onSelectionChange={onSelectionChange}
              onWeekChange={(o) => {
                setOffset(o)
                onSelectionChange([])
              }}
              startHour={8}
              endHour={22}
              describe={(slot, isSelected) => ({
                title: slot.label,
                lines: [
                  compactRange(slot.start, slot.end),
                  isSelected ? `$${slot.price} · Selected` : slot.status === 'available' ? `$${slot.price}` : slot.status === 'past' ? 'Past' : 'Booked',
                ],
              })}
              emptyMessage="This room is fully booked this week. Try the next week."
            />
          </section>

          <section className={styles.card} aria-labelledby="event-heading">
            <h2 id="event-heading" className={styles.cardTitle}>
              About your event
            </h2>
            <div className={styles.eventRow}>
              <Field label="Type of event" as="select" name="eventType" value={eventType} onChange={(e) => setEventType(e.target.value)} error={errors.eventType} options={[{ value: '', label: 'Choose…' }, ...EVENT_TYPES.map((t) => ({ value: t, label: t }))]} />
            </div>
            <Field label="Event details" as="textarea" name="eventDetails" placeholder="e.g. Family wedding reception, about 80 guests, needs a small stage for speeches" value={eventDetails} onChange={(e) => setEventDetails(e.target.value)} error={errors.eventDetails} />
          </section>

          <section className={styles.card} aria-labelledby="addons-heading">
            <h2 id="addons-heading" className={styles.cardTitle}>
              Add-ons <span className={styles.tag}>Optional</span>
            </h2>
            <fieldset className={styles.addonGroup}>
              <legend className={styles.addonTitle}>Equipment</legend>
              <div className={styles.addonItems}>
                {EQUIPMENT.map((item) => (
                  <label key={item.id} className={equipment[item.id] ? styles.addonActive : styles.addon}>
                    <input type="checkbox" checked={equipment[item.id]} onChange={(e) => setEquipment({ ...equipment, [item.id]: e.target.checked })} />
                    <span>
                      <strong>{item.label}</strong>
                      <span>${PRICES.equipment[item.id]}</span>
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>
            <div className={styles.addonGroup}>
              <p className={styles.addonTitle}>Catering</p>
              <Stepper label="Number of guests to cater" value={cateringGuests} onChange={setCateringGuests} min={0} max={room.guests} step={5} />
              <p className={styles.hint}>
                ${PRICES.cateringPerGuest} per guest. Leave at 0 for no catering. Up to {room.guests} guests in this room.
              </p>
              <Field label="Dietary needs (optional)" as="textarea" placeholder="e.g. 10 vegetarian, 2 gluten-free, 1 nut allergy" value={dietary} onChange={(e) => setDietary(e.target.value)} />
            </div>
          </section>

          <div className={styles.continueRow}>
            <Button size="lg" onClick={onContinue}>
              Continue
            </Button>
          </div>
        </div>

        <aside className={styles.summary} aria-labelledby="summary-heading">
          <h2 id="summary-heading" className={styles.sideTitle}>
            Booking Summary
          </h2>
          <div className={styles.summaryBody} aria-live="polite">
            <p className={styles.summaryLabel}>Room</p>
            <p className={styles.summaryLine}>
              <span>{selectedSlot ? `${room.name} · ${period.label}, ${shortDate(selectedSlot.date).split(', ')[1]}` : 'No time selected'}</span>
              <strong>{selectedSlot ? `$${selectedSlot.price}` : '—'}</strong>
            </p>
            <p className={styles.summaryLabel}>Add-ons</p>
            <p className={styles.summaryLine}>
              <span>{describeAddOns({ equipment, cateringGuests })}</span>
              <strong>${addOns}</strong>
            </p>
            <p className={styles.summaryTotal}>
              {total}
              <span>USD</span>
            </p>
          </div>
        </aside>
      </div>
    </div>
  )
}
