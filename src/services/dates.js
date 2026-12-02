// Date helpers. All calendars use local dates and weeks that start on Sunday (as in Figma).

export const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const LONG_DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

export function toISODate(date) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function fromISODate(iso) {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export function addDays(date, n) {
  const copy = new Date(date)
  copy.setDate(copy.getDate() + n)
  return copy
}

/** Sunday of the week `offset` weeks from the week containing `today`. */
export function weekStart(today, offset = 0) {
  const start = new Date(today.getFullYear(), today.getMonth(), today.getDate())
  start.setDate(start.getDate() - start.getDay() + offset * 7)
  return start
}

/** "8 – 14 Nov 2026" (or "29 Nov – 5 Dec 2026" across months). */
export function weekLabel(start) {
  const end = addDays(start, 6)
  const sameMonth = start.getMonth() === end.getMonth()
  const left = sameMonth ? `${start.getDate()}` : `${start.getDate()} ${MONTHS[start.getMonth()]}`
  return `${left} – ${end.getDate()} ${MONTHS[end.getMonth()]} ${end.getFullYear()}`
}

/** "Tuesday, 10 Nov 2026" */
export function longDate(iso) {
  const d = fromISODate(iso)
  return `${LONG_DAYS[d.getDay()]}, ${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`
}

/** "Tue, 10 Nov" */
export function shortDate(iso) {
  const d = fromISODate(iso)
  return `${DAY_NAMES[d.getDay()]}, ${d.getDate()} ${MONTHS[d.getMonth()]}`
}

/** 13.5 -> "1:30 PM", 9 -> "9 AM" */
export function formatHour(h) {
  const whole = Math.floor(h)
  const mins = Math.round((h - whole) * 60)
  const suffix = whole >= 12 ? 'PM' : 'AM'
  const h12 = whole % 12 === 0 ? 12 : whole % 12
  return mins ? `${h12}:${String(mins).padStart(2, '0')} ${suffix}` : `${h12} ${suffix}`
}

/** Compact Figma style: "9 AM–12 PM", "1–4 PM", "6–7:30 PM". */
export function compactRange(start, end) {
  const s = formatHour(start)
  const e = formatHour(end)
  return start < 12 === end < 12 ? `${s.replace(/ (AM|PM)$/, '')}–${e}` : `${s}–${e}`
}

/** "Thu, 12 Nov 2026 · 6–8 PM" (Figma volunteer confirmations) */
export function slotLabel(date, start, end) {
  return `${shortDate(date)} ${fromISODate(date).getFullYear()} · ${compactRange(start, end)}`
}

/** "6 PM – 8 PM" */
export function formatRange(start, end) {
  return `${formatHour(start)} – ${formatHour(end)}`
}
