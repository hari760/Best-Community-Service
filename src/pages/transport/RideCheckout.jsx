import { useLocation, useNavigate } from 'react-router-dom'
import BackButton from '../../components/BackButton.jsx'
import Checkout from '../../components/checkout/Checkout.jsx'
import StatusPage from '../StatusPage.jsx'
import { useAuth } from '../../auth/useAuth.js'
import { createBooking } from '../../services/bookings.js'
import { formatHour, longDate } from '../../services/dates.js'

/** Figma Ride-Payments (37:5526). */
export default function RideCheckout() {
  const { state } = useLocation()
  const navigate = useNavigate()
  const user = useAuth()
  const d = state?.draft

  if (!d) {
    return (
      <StatusPage
        title="Your ride details were lost"
        message="This can happen if the page was opened directly. Please choose your pickup time and trip details again."
      />
    )
  }

  const summary = [
    { label: 'Date', value: longDate(d.slot.date) },
    { label: 'Pickup', value: `${formatHour(d.time)} · ${d.pickup}` },
    { label: 'Drop-off', value: d.dropoff },
    ...(d.roundTrip ? [{ label: 'Return pickup-time', value: formatHour(d.returnTime) }] : [{ label: 'Trip', value: 'One-way' }]),
    { label: 'Passengers', value: String(d.passengers) },
    ...(d.notes ? [{ label: 'Notes', value: d.notes }] : []),
  ]

  return (
    <>
      <BackButton fallback="/transport/ride" />
      <Checkout
        steps={['Ride selected', 'Trip details', 'Payment']}
        amount={d.total}
        holdSlotId={d.slot.id}
        restartPath="/transport/ride"
        onPaid={(payment) =>
          createBooking({ userId: user.id, type: 'ride', slotId: d.slot.id, title: `Ride on ${longDate(d.slot.date)}`, summary, total: d.total, paymentId: payment.paymentId })
        }
        onSuccess={(booking) => navigate(`/bookings/${booking.ref}`, { replace: true, state: { booking } })}
      />
    </>
  )
}
