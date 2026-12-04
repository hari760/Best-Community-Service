// Time slots for every calendar in the app.
//
// Flow (scope decision): slots are set up in advance (hardcoded here as SCHEDULES), volunteers
// cover them, and users can book only covered slots. Rooms are booked directly.
//
// Slot ids:
//   room:<roomId>:<date>:<period>   rides:<date>:<start>   care-<type>:<date>:<start>
//   teach:<date>:<start>            class:<sessionKey>:<date>
import { ServiceError, now, read, respond, update } from './db.js'
import { CLASS_TEMPLATES, ROOMS, ROOM_PERIODS, SCHEDULES, PRICES } from './seed.js'
import { DAY_NAMES, addDays, fromISODate, toISODate, weekLabel, weekStart } from './dates.js'
import { roomSlotPrice } from './pricing.js'

export const HOLD_MINUTES = 30
export const WEEKS_AHEAD = 4 // current week + 3 more

// Deterministic pseudo-random number in [0, 1) so seed data is stable between visits.
function hash01(text) {
  let h = 2166136261
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return (h >>> 0) / 4294967296
}

export function parseSlotId(id) {
  const parts = id.split(':')
  const kind = parts[0]
  if (kind === 'room') return { kind, roomId: parts[1], date: parts[2], period: parts[3] }
  if (kind === 'class') return { kind, sessionKey: parts[1], date: parts[2] }
  if (kind.startsWith('care-')) return { kind: 'care', careType: kind.slice(5), date: parts[1], start: Number(parts[2]) }
  return { kind, date: parts[1], start: Number(parts[2]) }
}

function seedStatus(id, kind) {
  const h = hash01(id)
  if (kind === 'room') return h < 0.3 ? 'booked' : 'open'
  if (kind === 'teach') return h < 0.4 ? 'taken' : 'open'
  // rides and care: some still need a volunteer, some are covered, some already booked
  if (h < 0.3) return 'uncovered'
  if (h < 0.5) return 'booked'
  return 'covered'
}

function rawStatus(state, id, kind) {
  return state.slotState[id]?.status ?? seedStatus(id, kind)
}

function activeHold(state, key) {
  const hold = state.holds[key]
  return hold && new Date(hold.expiresAt) > now() ? hold : null
}

function startsAt(date, hour) {
  const d = fromISODate(date)
  d.setHours(Math.floor(hour), Math.round((hour % 1) * 60), 0, 0)
  return d
}

function isPast(date, hour) {
  return startsAt(date, hour) <= now()
}

function clampOffset(offset) {
  return Math.max(0, Math.min(WEEKS_AHEAD - 1, offset))
}

function weekDays(offset) {
  const start = weekStart(now(), clampOffset(offset))
  const today = toISODate(now())
  return {
    start,
    label: weekLabel(start),
    offset: clampOffset(offset),
    canGoBack: clampOffset(offset) > 0,
    canGoForward: clampOffset(offset) < WEEKS_AHEAD - 1,
    days: Array.from({ length: 7 }, (_, i) => {
      const date = addDays(start, i)
      const iso = toISODate(date)
      return { date: iso, weekday: i, dayName: DAY_NAMES[i], dayNum: date.getDate(), isToday: iso === today, slots: [] }
    }),
  }
}

/** Status of a slot as one viewer sees it. */
function viewStatus(state, id, kind, viewer, userId, date, start) {
  if (isPast(date, start)) return 'past'
  const raw = rawStatus(state, id, kind)
  const hold = activeHold(state, id)
  const heldByOther = hold && hold.userId !== userId

  if (kind === 'room') return raw === 'booked' || heldByOther ? 'booked' : 'available'
  if (kind === 'teach') return raw === 'taken' ? 'taken' : 'available'

  // rides / care
  if (viewer === 'volunteer') return raw === 'uncovered' ? 'available' : 'covered'
  if (raw === 'uncovered') return null // users only see covered slots
  return raw === 'booked' || heldByOther ? 'booked' : 'available'
}

function buildWeek(state, { service, offset = 0, roomId, careType = 'elderly', viewer = 'user', userId = null }) {
  const week = weekDays(offset)
  const room = service === 'room' ? ROOMS.find((r) => r.id === roomId) : null
  if (service === 'room' && !room) throw new ServiceError('NOT_FOUND', 'Room not found.')

  for (const day of week.days) {
    if (service === 'room') {
      for (const p of ROOM_PERIODS) {
        const id = `room:${room.id}:${day.date}:${p.id}`
        day.slots.push({
          id,
          date: day.date,
          start: p.start,
          end: p.end,
          label: p.label,
          price: roomSlotPrice(room, p.id),
          status: viewStatus(state, id, 'room', viewer, userId, day.date, p.start),
        })
      }
      continue
    }

    const schedule = SCHEDULES[service]
    if (!schedule.days.includes(day.weekday)) {
      day.noService = true
      continue
    }
    const prefix = service === 'care' ? `care-${careType}` : service
    for (const [start, end] of schedule.windows) {
      const id = `${prefix}:${day.date}:${start}`
      const status = viewStatus(state, id, service, viewer, userId, day.date, start)
      if (status === null) continue
      const price = service === 'care' ? PRICES.careVisit : service === 'rides' ? PRICES.rideLeg : undefined
      day.slots.push({ id, date: day.date, start, end, status, price })
    }
  }
  return week
}

/**
 * One week of slots for a calendar.
 * service: 'room' | 'rides' | 'care' | 'teach'; viewer: 'user' | 'volunteer'.
 * Slot status: 'available' | 'booked' | 'covered' | 'taken' | 'past'.
 */
export function getWeek(options) {
  return respond(() => buildWeek(read(), options))
}

// ---------- Classes ----------

function enrolledCount(state, sessionId) {
  return state.bookings.filter((b) => b.kind === 'booking' && b.slotId === sessionId).length
}

function sessionsForWeek(state, week) {
  const sessions = []
  for (const day of week.days) {
    for (const t of CLASS_TEMPLATES.filter((tpl) => tpl.weekday === day.weekday)) {
      sessions.push({ ...t, sessionKey: t.id, date: day.date })
    }
    for (const custom of state.classSessions.filter((s) => s.date === day.date)) {
      sessions.push({ ...custom })
    }
  }
  return sessions
}

function decorateSession(state, s, userId) {
  const id = `class:${s.sessionKey}:${s.date}`
  const registered =
    !!userId && state.bookings.some((b) => b.kind === 'booking' && b.slotId === id && b.userId === userId)
  let status = 'available'
  if (isPast(s.date, s.start)) status = 'past'
  else if (s.full || enrolledCount(state, id) >= s.capacity) status = 'full'
  else if (registered) status = 'registered'
  return { ...s, id, tone: s.category, price: PRICES.classSession, status }
}

export function getClassWeek({ offset = 0, userId = null } = {}) {
  return respond(() => {
    const state = read()
    const week = weekDays(offset)
    for (const s of sessionsForWeek(state, week)) {
      const day = week.days.find((d) => d.date === s.date)
      day.slots.push(decorateSession(state, s, userId))
    }
    week.days.forEach((d) => d.slots.sort((a, b) => a.start - b.start))
    return week
  })
}

function findSession(state, id) {
  const { sessionKey, date } = parseSlotId(id)
  const tpl = CLASS_TEMPLATES.find((t) => t.id === sessionKey)
  if (tpl && fromISODate(date).getDay() === tpl.weekday) return { ...tpl, sessionKey, date }
  return state.classSessions.find((s) => s.sessionKey === sessionKey && s.date === date) ?? null
}

export function getClassSession(id, userId = null) {
  return respond(() => {
    const state = read()
    const s = findSession(state, id)
    if (!s) throw new ServiceError('NOT_FOUND', 'Class not found.')
    return decorateSession(state, s, userId)
  })
}

// ---------- Holds (SRS 5.1.2) ----------

function holdKey(id, userId) {
  return id.startsWith('class:') ? `${id}|${userId}` : id
}

/** Throws unless the user may book this slot right now. Used by holdSlot and by bookings. */
export function assertBookable(state, id, userId) {
  const info = parseSlotId(id)
  if (info.kind === 'class') {
    const s = findSession(state, id)
    if (!s) throw new ServiceError('NOT_FOUND', 'Class not found.')
    const status = decorateSession(state, s, userId).status
    if (status === 'past') throw new ServiceError('UNAVAILABLE', 'This class has already started.')
    if (status === 'full') throw new ServiceError('UNAVAILABLE', 'This class is full.')
    if (status === 'registered') throw new ServiceError('UNAVAILABLE', 'You are already registered for this class.')
    return
  }
  const start = info.kind === 'room' ? ROOM_PERIODS.find((p) => p.id === info.period).start : info.start
  if (isPast(info.date, start)) throw new ServiceError('UNAVAILABLE', 'This time has already passed.')
  const kind = info.kind
  const raw = rawStatus(state, id, kind)
  const bookable = kind === 'room' ? raw === 'open' : raw === 'covered'
  if (!bookable) throw new ServiceError('UNAVAILABLE', 'Sorry, that slot is no longer available.')
  const hold = activeHold(state, id)
  if (hold && hold.userId !== userId)
    throw new ServiceError('UNAVAILABLE', 'Someone else is checking out this slot right now.')
}

/** Reserve a slot for HOLD_MINUTES while the user checks out. Returns { expiresAt }. */
export function holdSlot(id, userId) {
  return respond(() =>
    update((state) => {
      assertBookable(state, id, userId)
      // Re-opening the same checkout keeps the original timer (no free extensions).
      const existing = activeHold(state, holdKey(id, userId))
      if (existing && existing.userId === userId) return { expiresAt: existing.expiresAt }
      // A user holds one slot at a time; starting a new checkout frees the old one.
      for (const [key, hold] of Object.entries(state.holds)) {
        if (hold.userId === userId) delete state.holds[key]
      }
      const expiresAt = new Date(now().getTime() + HOLD_MINUTES * 60 * 1000).toISOString()
      state.holds[holdKey(id, userId)] = { userId, expiresAt }
      return { expiresAt }
    }),
  )
}

export function releaseSlot(id, userId) {
  return respond(() =>
    update((state) => {
      const key = holdKey(id, userId)
      if (state.holds[key]?.userId === userId) delete state.holds[key]
    }),
  )
}

/** True if `userId` holds `id` and the hold hasn't expired. */
export function hasActiveHold(state, id, userId) {
  const hold = activeHold(state, holdKey(id, userId))
  return !!hold && hold.userId === userId
}

export function markBooked(state, id, userId) {
  delete state.holds[holdKey(id, userId)]
  if (!id.startsWith('class:')) {
    state.slotState[id] = { ...state.slotState[id], status: 'booked', bookedBy: userId }
  }
}

// ---------- Volunteers covering slots ----------

/** Volunteer covers slots. Applications are approved instantly (scope decision). */
export function coverSlots(state, ids, userId, classInfo) {
  if (!ids.length) throw new ServiceError('INVALID', 'Pick at least one time slot.')
  for (const id of ids) {
    const info = parseSlotId(id)
    if (isPast(info.date, info.start)) throw new ServiceError('UNAVAILABLE', 'One of those times has already passed.')
    const raw = rawStatus(state, id, info.kind)
    const free = info.kind === 'teach' ? raw === 'open' : raw === 'uncovered'
    if (!free) throw new ServiceError('UNAVAILABLE', 'One of those slots was just taken by another volunteer.')
  }
  for (const id of ids) {
    const info = parseSlotId(id)
    if (info.kind === 'teach') {
      state.slotState[id] = { status: 'taken', volunteerId: userId }
      const end = SCHEDULES.teach.windows.find(([s]) => s === info.start)[1]
      state.classSessions.push({
        sessionKey: `vt${state.refCounter}${info.start}${info.date.replaceAll('-', '')}`,
        date: info.date,
        weekday: fromISODate(info.date).getDay(),
        start: info.start,
        end,
        capacity: 12,
        full: false,
        rating: null,
        room: 'Classroom 3',
        level: 'All levels',
        ...classInfo,
      })
    } else {
      state.slotState[id] = { status: 'covered', volunteerId: userId }
    }
  }
}

export function volunteerFor(state, id) {
  return state.slotState[id]?.volunteerId ?? 'seed-volunteer'
}
