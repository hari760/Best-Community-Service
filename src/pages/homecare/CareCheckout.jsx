import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import BackButton from '../../components/BackButton.jsx'
import Checkout from '../../components/checkout/Checkout.jsx'
import { useAuth } from '../../auth/useAuth.js'
import { createBooking } from '../../services/bookings.js'
import { PRICES } from '../../services/seed.js'
import { longDate } from '../../services/dates.js'
import { careTypeLabel, visitName, visitTime } from './careText.js'

/** Figma Care-Payments (86:329). */
export default function CareCheckout() {
  const { state } = useLocation()
  const navigate = useNavigate()
  const user = useAuth()
  if (!state?.slot || !state?.recipient) return <Navigate to="/home-care/book" replace />
  const { slot, careType, recipient } = state

  const summary = [
    { label: 'Date', value: longDate(slot.date) },
    { label: 'Time', value: visitTime(slot.start) },
    { label: 'Care type', value: careTypeLabel(careType) },
    { label: 'Receiving care', value: `${recipient.name}, ${recipient.age}` },
    { label: 'Address', value: recipient.address },
    ...(recipient.notes ? [{ label: 'Care needs & notes', value: recipient.notes }] : []),
  ]

  return (
    <>
      <BackButton fallback="/home-care/book" />
      <Checkout
        steps={['Visit selected', 'Care details', 'Payment']}
        amount={PRICES.careVisit}
        holdSlotId={slot.id}
        restartPath="/home-care/book"
        restartLabel="Choose another visit"
        onPaid={(payment) =>
          createBooking({
            userId: user.id,
            type: 'care',
            slotId: slot.id,
            title: `${careTypeLabel(careType)} · ${visitName(slot.start)}`,
            summary,
            total: PRICES.careVisit,
            paymentId: payment.paymentId,
          })
        }
        onSuccess={(booking) => navigate(`/bookings/${booking.ref}`, { replace: true, state: { booking } })}
      />
    </>
  )
}
