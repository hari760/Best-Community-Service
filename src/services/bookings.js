// Bookings, volunteer applications and donations (mock persistence in localStorage).
import { ServiceError, nextRef, now, read, respond, update } from './db.js'
import { assertBookable, coverSlots, hasActiveHold, markBooked, volunteerFor } from './slots.js'
import { pushNotification } from './notify.js'

const BOOKING_PREFIX = { room: 'RM', class: 'CL', ride: 'RD', care: 'HC' }
const APPLICATION_PREFIX = { teach: 'VT', drive: 'DR', care: 'CG' }

function requireUser(state, userId) {
  if (!userId || !state.users.some((u) => u.id === userId))
    throw new ServiceError('SIGNED_OUT', 'Please sign in to continue.')
}

/**
 * Confirm a paid booking. The user must still hold the slot (checkout timer not expired).
 * `summary` is a list of { label, value } rows shown on the confirmation page and in My Bookings.
 */
export function createBooking({ userId, type, slotId, title, summary, total, paymentId }) {
  return respond(() =>
    update((state) => {
      requireUser(state, userId)
      if (!BOOKING_PREFIX[type]) throw new ServiceError('INVALID', 'Unknown booking type.')
      if (!hasActiveHold(state, slotId, userId))
        throw new ServiceError('SESSION_EXPIRED', 'Your checkout session expired, so the slot was released.')
      assertBookable(state, slotId, userId)
      markBooked(state, slotId, userId)

      const booking = {
        ref: nextRef(state, BOOKING_PREFIX[type]),
        kind: 'booking',
        type,
        userId,
        slotId,
        title,
        summary,
        total,
        paymentId,
        createdAt: now().toISOString(),
      }
      state.bookings.push(booking)
      pushNotification(state, userId, `${title} confirmed (${booking.ref}). A confirmation email was sent (simulated).`)

      // Mock email to the volunteer covering this ride or visit (Scope 6.3.2).
      if (type === 'ride' || type === 'care') {
        pushNotification(state, volunteerFor(state, slotId), `New ${type === 'care' ? 'home care visit' : 'ride'} booked: ${title} (${booking.ref}). Details emailed to you (simulated).`)
      }
      return booking
    }),
  )
}

/** Volunteer application: covers the chosen slots straight away (instant approval, mock checks). */
export function createApplication({ userId, type, slotIds, title, summary, classInfo }) {
  return respond(() =>
    update((state) => {
      requireUser(state, userId)
      if (!APPLICATION_PREFIX[type]) throw new ServiceError('INVALID', 'Unknown application type.')
      coverSlots(state, slotIds, userId, classInfo)
      const application = {
        ref: nextRef(state, APPLICATION_PREFIX[type]),
        kind: 'application',
        type,
        userId,
        slotIds,
        title,
        summary,
        status: 'Approved (checks simulated)',
        createdAt: now().toISOString(),
      }
      state.bookings.push(application)
      pushNotification(state, userId, `Application ${application.ref} approved. Your times are now open for booking.`)
      return application
    }),
  )
}

/**
 * Donation. Anonymous donations are NOT recorded anywhere (scope decision); only a
 * reference number is returned for the confirmation page.
 */
export function createDonation({ userId = null, amount, anonymous, paymentId }) {
  return respond(() =>
    update((state) => {
      if (!(amount > 0)) throw new ServiceError('INVALID', 'Enter an amount greater than $0.')
      const ref = nextRef(state, 'DN')
      const donation = { ref, kind: 'donation', type: 'donation', amount, anonymous, createdAt: now().toISOString() }
      if (anonymous) return donation
      requireUser(state, userId)
      Object.assign(donation, { userId, paymentId, title: 'Donation', total: amount })
      state.bookings.push(donation)
      pushNotification(state, userId, `Thank you for your $${amount} donation (${ref}). Tax receipt emailed (simulated).`)
      return donation
    }),
  )
}

export function listMyBookings(userId) {
  return respond(() => {
    const state = read()
    return state.bookings
      .filter((b) => b.userId === userId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  })
}

export function getBooking(ref, userId) {
  return respond(() => {
    const booking = read().bookings.find((b) => b.ref === ref && b.userId === userId)
    if (!booking) throw new ServiceError('NOT_FOUND', 'Booking not found.')
    return booking
  })
}
