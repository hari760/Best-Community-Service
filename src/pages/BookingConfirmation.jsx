import { useLocation, useParams } from 'react-router-dom'
import ConfirmationCard from '../components/checkout/ConfirmationCard.jsx'
import { NotFound } from './StatusPage.jsx'
import { useAuth } from '../auth/useAuth.js'
import { useAsync } from '../hooks/useAsync.js'
import { getBooking } from '../services/bookings.js'
import { longDate, toISODate } from '../services/dates.js'
import Loading from '../components/Loading.jsx'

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
  if (!booking) return <Loading />

  const isApplication = booking.kind === 'application'
  const isDonation = booking.type === 'donation'
  const title = isApplication ? 'Application submitted' : TITLES[booking.type]
  let rows = [...(booking.summary ?? [])]
  if (isDonation) {
    rows = [
      { label: 'Donor', value: `${user.name} · Registered donor` },
      { label: 'Amount', value: `$${booking.amount}`, emphasis: true },
      { label: 'Date', value: longDate(toISODate(new Date(booking.createdAt))) },
    ]
  } else if (booking.total != null && !isApplication) {
    rows.push({ label: booking.type === 'class' ? 'Fee paid' : 'Total paid', value: `$${booking.total}`, emphasis: true })
  }
  if (isApplication) rows.push({ label: 'Status', value: booking.status })

  return (
    <ConfirmationCard
      title={title}
      message={
        isApplication
          ? 'You’re approved and your times are now open for booking. (Checks are simulated in this demo.)'
          : isDonation
            ? 'Your gift supports classes, rides and home care in our community. A tax receipt was emailed to you (simulated).'
            : 'Thank you! A confirmation has been sent to your email (simulated).'
      }
      refLabel={isApplication ? 'Application ref:' : booking.type === 'donation' ? 'Donation ref:' : 'Booking ref:'}
      reference={booking.ref}
      rows={rows}
    />
  )
}
