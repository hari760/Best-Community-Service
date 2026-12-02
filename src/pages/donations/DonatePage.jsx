import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import BackButton from '../../components/BackButton.jsx'
import Checkout from '../../components/checkout/Checkout.jsx'
import AmountPicker from './AmountPicker.jsx'
import { useAuth } from '../../auth/useAuth.js'
import { createDonation } from '../../services/bookings.js'

/**
 * Figma Donate-Anonymous (2054:367) and Donate-Registered (2054:637). REQ-7-1..7-4.
 * Anonymous gifts need no account and are not recorded (scope decision).
 */
export default function DonatePage({ anonymous }) {
  const navigate = useNavigate()
  const user = useAuth()
  const [choice, setChoice] = useState('25')
  const [other, setOther] = useState('')
  const amount = choice === 'other' ? Math.floor(Number(other)) : Number(choice)

  return (
    <>
      <BackButton fallback="/donate" />
      <Checkout
        heading="Make a donation"
        steps={['Donation type', 'Amount', 'Payment']}
        amount={amount}
        payLabel="Donate"
        showProfile={!anonymous}
        validate={() => (amount > 0 ? '' : 'Enter a donation amount greater than $0.')}
        sidebar={
          <AmountPicker
            choice={choice}
            otherAmount={other}
            onChoice={setChoice}
            onOther={setOther}
            note={anonymous ? 'Anonymous gift — no name or receipt attached.' : 'Tax receipt will be emailed to your profile address (simulated).'}
            noteTone={anonymous ? 'muted' : 'green'}
          />
        }
        onPaid={(payment) =>
          createDonation({ userId: anonymous ? null : user.id, amount, anonymous, paymentId: payment.paymentId })
        }
        onSuccess={(donation) =>
          anonymous
            ? navigate('/donate/thank-you', { replace: true, state: { donation } })
            : navigate(`/bookings/${donation.ref}`, { replace: true, state: { booking: donation } })
        }
      />
    </>
  )
}
