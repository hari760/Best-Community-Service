import chevronLeft from '../../assets/icons/chevron-left.svg'
import chevronRight from '../../assets/icons/chevron-right-dark.svg'
import { compactRange, formatHour, longDate } from '../../services/dates.js'
import styles from './WeekCalendar.module.css'

const HEADER_PX = 52

/** Statuses a user can click. Everything else is shown but locked. */
const SELECTABLE = new Set(['available'])

const DEFAULT_STATUS_TEXT = {
  available: 'Available',
  booked: 'Booked',
  covered: 'Covered',
  taken: 'Taken',
  full: 'Full',
  registered: 'Registered',
  past: 'Past',
}

/**
 * Figma Week-View (Care-Slots, Ride-Details, Room-Details...).
 *
 * week:      result of slots.getWeek / getClassWeek
 * mode:      'single' (booking: one slot) | 'multi' (volunteering: several) — REQ-2-4
 * selected:  array of selected slot ids
 * legend:    [{ status, label }] shown top-right
 * describe:  optional (slot) => { title, lines: [] } for custom slot text
 */
export default function WeekCalendar({
  week,
  loading = false,
  error = null,
  onRetry,
  mode = 'single',
  selected = [],
  onSelectionChange,
  onWeekChange,
  legend = [
    { status: 'available', label: 'Available' },
    { status: 'selected', label: 'Selected' },
    { status: 'booked', label: 'Booked' },
  ],
  statusText = DEFAULT_STATUS_TEXT,
  describe,
  startHour,
  endHour,
  hourPx: HOUR_PX = 30, // Figma Week-View: 30px per hour (classes calendar uses 40)
  emptyMessage = 'No open times this week. Try the next week.',
}) {
  const allSlots = week ? week.days.flatMap((d) => d.slots) : []
  const first = startHour ?? Math.min(...allSlots.map((s) => Math.floor(s.start)), 9)
  const last = endHour ?? Math.max(...allSlots.map((s) => Math.ceil(s.end)), 17)
  const bodyHeight = HEADER_PX + HOUR_PX * (last - first + 1)
  const hours = Array.from({ length: last - first }, (_, i) => first + i)
  const selectedDays = new Set(allSlots.filter((s) => selected.includes(s.id)).map((s) => s.date))
  const noneOpen = week && !loading && !error && !allSlots.some((s) => SELECTABLE.has(s.status))

  const toggle = (slot) => {
    if (!SELECTABLE.has(slot.status)) return
    const isSelected = selected.includes(slot.id)
    if (mode === 'single') onSelectionChange(isSelected ? [] : [slot.id])
    else onSelectionChange(isSelected ? selected.filter((id) => id !== slot.id) : [...selected, slot.id])
  }

  const yFor = (h) => HEADER_PX + HOUR_PX * (h - first + 1)

  return (
    <div className={styles.calendar}>
      <div className={styles.toolbar}>
        <div className={styles.weekNav}>
          <button
            type="button"
            className={styles.navButton}
            onClick={() => onWeekChange(week.offset - 1)}
            disabled={!week?.canGoBack || loading}
            aria-label="Previous week"
          >
            <img src={chevronLeft} alt="" width="16" height="16" />
          </button>
          <button
            type="button"
            className={styles.navButton}
            onClick={() => onWeekChange(week.offset + 1)}
            disabled={!week?.canGoForward || loading}
            aria-label="Next week"
          >
            <img src={chevronRight} alt="" width="16" height="16" />
          </button>
          <p className={styles.weekLabel} aria-live="polite">
            {week?.label ?? 'Loading…'}
          </p>
        </div>
        <ul className={styles.legend} aria-label="Legend">
          {legend.map((item) => (
            <li key={item.label} className={styles.legendItem}>
              <span className={`${styles.swatch} ${styles[`swatch_${item.status}`] ?? ''}`} />
              {item.label}
            </li>
          ))}
        </ul>
      </div>

      <div className={styles.view} aria-busy={loading || undefined}>
        <div className={styles.gutter} style={{ height: bodyHeight }} aria-hidden="true">
          {hours.map((h) => (
            <span key={h} className={styles.hourLabel} style={{ top: yFor(h) - 7 }}>
              {formatHour(h)}
            </span>
          ))}
        </div>

        {(week?.days ?? placeholderDays()).map((day) => {
          const highlighted = selectedDays.has(day.date)
          return (
            <div key={day.date} className={styles.day} style={{ height: bodyHeight }} role="group" aria-label={day.dayNum ? longDate(day.date) : undefined}>
              <div className={styles.dayHeader}>
                <span className={highlighted ? styles.dayNameActive : styles.dayName}>{day.dayName}</span>
                <span className={highlighted ? styles.dateActive : day.isToday ? styles.dateToday : styles.date}>
                  {day.dayNum}
                </span>
              </div>
              {hours.map((h) => (
                <div key={h} className={styles.hourLine} style={{ top: yFor(h) }} />
              ))}
              {day.noService && <p className={styles.noService}>No service</p>}
              {day.slots.map((slot) => {
                const isSelected = selected.includes(slot.id)
                const selectable = SELECTABLE.has(slot.status)
                const info = describe?.(slot, isSelected) ?? {
                  title: slot.label ?? compactRange(slot.start, slot.end),
                  lines: [isSelected ? 'Selected' : statusText[slot.status]],
                }
                const look = isSelected ? 'selected' : slot.status
                const top = yFor(slot.start) + 2
                const height = HOUR_PX * (slot.end - slot.start) - 4
                return (
                  <button
                    key={slot.id}
                    type="button"
                    className={`${styles.slot} ${styles[`slot_${look}`] ?? ''} ${slot.tone ? styles[`tone_${slot.tone}`] ?? '' : ''}`}
                    style={{ top, height }}
                    // Locked while a new week/type loads, so stale slots can't be picked.
                    disabled={!selectable || loading}
                    aria-pressed={selectable ? isSelected : undefined}
                    aria-label={`${longDate(slot.date)}, ${formatHour(slot.start)} to ${formatHour(slot.end)}${slot.title ? `, ${slot.title}` : ''}: ${isSelected ? 'selected' : statusText[slot.status]?.toLowerCase()}${slot.price ? `, $${slot.price}` : ''}`}
                    onClick={() => toggle(slot)}
                  >
                    <span className={styles.slotTitle}>
                      {isSelected && mode === 'multi' ? '✓ ' : ''}
                      {info.title}
                    </span>
                    {info.lines.filter(Boolean).map((line) => (
                      <span key={line} className={styles.slotLine}>
                        {line}
                      </span>
                    ))}
                  </button>
                )
              })}
            </div>
          )
        })}

        {loading && !error && (
          <div className={styles.overlay} role="status">
            Loading times…
          </div>
        )}
        {error && (
          <div className={styles.overlay} role="alert">
            <span>Couldn’t load times.</span>
            {onRetry && (
              <button type="button" className={styles.retry} onClick={onRetry}>
                Try again
              </button>
            )}
          </div>
        )}
        {noneOpen && (
          <div className={styles.overlay} role="status">
            {emptyMessage}
          </div>
        )}
      </div>
    </div>
  )
}

function placeholderDays() {
  return ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((dayName, i) => ({
    date: `placeholder-${i}`,
    dayName,
    dayNum: '',
    slots: [],
  }))
}
