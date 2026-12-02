import { useLocation, useParams } from 'react-router-dom'
import ConfirmationCard from '../components/checkout/ConfirmationCard.jsx'
import { NotFound } from './StatusPage.jsx'
import { useAuth } from '../auth/useAuth.js'
import { useAsync } from '../hooks/useAsync.js'
import { getBooking } from '../services/bookings.js'

const TITLES = {
  room: 'Booking confirmed',
  class: 'Registration confirmed',
  ride: 'Ride booked',
  care: 'Visit booked',
  teach: 'Application submitted',
  drive: 'Application submitted',
  donation: 'Thank you for your donation',
}

/** Shared confirmation page for every booking, application and registered donation (REQ-2-7). */
export default function BookingConfirmation() {
  const { ref } = useParams()
  const { state } = useLocation()
  const user = useAuth()
  const fromState = state?.booking?.ref === ref ? state.booking : null
  const query = useAsync(() => (fromState ? Promise.resolve(fromState) : getBooking(ref, user.id)), [ref])

  if (query.error) return <NotFound />
  const booking = query.data
  if (!booking) return <p role="status">Loading…</p>

  const isApplication = booking.kind === 'application'
  const title = isApplication ? 'Application submitted' : TITLES[booking.type]
  const rows = [...(booking.summary ?? [])]
  if (booking.total != null && !isApplication) rows.push({ label: booking.type === 'class' ? 'Fee paid' : 'Total paid', value: `$${booking.total}`, emphasis: true })
  if (isApplication) rows.push({ label: 'Status', value: booking.status })

  return (
    <ConfirmationCard
      title={title}
      message={
        isApplication
          ? 'You’re approved and your times are now open for booking. (Checks are simulated in this demo.)'
          : 'Thank you! A confirmation has been sent to your email (simulated).'
      }
      refLabel={isApplication ? 'Application ref:' : booking.type === 'donation' ? 'Donation ref:' : 'Booking ref:'}
      reference={booking.ref}
      rows={rows}
    />
  )
}
