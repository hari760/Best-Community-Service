import { useNavigate, useParams } from 'react-router-dom'
import BackButton from '../../components/BackButton.jsx'
import Checkout from '../../components/checkout/Checkout.jsx'
import { NotFound } from '../StatusPage.jsx'
import { useAuth } from '../../auth/useAuth.js'
import { useAsync } from '../../hooks/useAsync.js'
import { getClassSession } from '../../services/slots.js'
import { createBooking } from '../../services/bookings.js'
import { formatRange, longDate } from '../../services/dates.js'
import Loading from '../../components/Loading.jsx'

/** Figma Class-Payments (35:3371). */
export default function ClassCheckout() {
  const { sessionId } = useParams()
  const id = decodeURIComponent(sessionId)
  const navigate = useNavigate()
  const user = useAuth()
  // Load once; don't re-fetch when the booking changes the class status.
  const query = useAsync(() => getClassSession(id), [id])

  if (query.error) return <NotFound />
  const s = query.data
  if (!s) return <Loading />

  const summary = [
    { label: 'Class', value: s.title },
    { label: 'Date', value: longDate(s.date) },
    { label: 'Time', value: formatRange(s.start, s.end) },
    { label: 'Location', value: `${s.room} · Best Community Center` },
  ]

  return (
    <>
      <BackButton fallback={`/classes/session/${encodeURIComponent(id)}`} />
      <Checkout
        steps={['Class selected', 'Class details', 'Payment']}
        amount={s.price}
        holdSlotId={s.id}
        restartPath="/classes/calendar"
        restartLabel="Choose another class"
        onPaid={(payment) =>
          createBooking({ userId: user.id, type: 'class', slotId: s.id, title: s.title, summary, total: s.price, paymentId: payment.paymentId })
        }
        onSuccess={(booking) => navigate(`/bookings/${booking.ref}`, { replace: true, state: { booking } })}
      />
    </>
  )
}
