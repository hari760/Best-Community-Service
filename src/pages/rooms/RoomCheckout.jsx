import { useLocation, useNavigate, useParams } from 'react-router-dom'
import BackButton from '../../components/BackButton.jsx'
import Checkout from '../../components/checkout/Checkout.jsx'
import StatusPage from '../StatusPage.jsx'
import { useAuth } from '../../auth/useAuth.js'
import { createBooking } from '../../services/bookings.js'
import { formatRange, longDate } from '../../services/dates.js'
import { describeAddOns } from './roomText.js'

/** Figma Room-Payments (35:917). Draft comes from Room-Details via router state. */
export default function RoomCheckout() {
  const { roomId } = useParams()
  const { state } = useLocation()
  const navigate = useNavigate()
  const user = useAuth()
  const draft = state?.draft

  if (!draft || draft.roomId !== roomId) {
    return (
      <StatusPage
        title="Your booking details were lost"
        message="This can happen after a long pause or if the page was opened directly. Please choose your time and add-ons again."
      />
    )
  }

  const summary = [
    { label: 'Room', value: draft.roomName },
    { label: 'Date', value: longDate(draft.slot.date) },
    { label: 'Time', value: `${draft.slot.label} · ${formatRange(draft.slot.start, draft.slot.end)}` },
    { label: 'Event', value: draft.eventType },
    { label: 'Add-ons', value: describeAddOns(draft) },
    ...(draft.dietary ? [{ label: 'Dietary needs', value: draft.dietary }] : []),
  ]

  return (
    <>
      <BackButton fallback={`/rooms/${roomId}`} />
      <Checkout
        steps={['Room selected', 'Date & add-ons', 'Payment']}
        amount={draft.total}
        holdSlotId={draft.slot.id}
        restartPath={`/rooms/${roomId}`}
        onPaid={(payment) =>
          createBooking({
            userId: user.id,
            type: 'room',
            slotId: draft.slot.id,
            title: draft.roomName,
            summary,
            total: draft.total,
            paymentId: payment.paymentId,
          })
        }
        onSuccess={(booking) => navigate(`/bookings/${booking.ref}`, { replace: true, state: { booking } })}
      />
    </>
  )
}
