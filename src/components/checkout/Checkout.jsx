import { useEffect, useRef, useState } from 'react'
import Button from '../form/Button.jsx'
import Field from '../form/Field.jsx'
import { Alert } from '../form/FormCard.jsx'
import ProfileCard from './ProfileCard.jsx'
import { useAuth } from '../../auth/useAuth.js'
import { now } from '../../services/db.js'
import { holdSlot, releaseSlot } from '../../services/slots.js'
import { PAYMENT_METHODS, pay, validateCard } from '../../services/payments.js'
import cardIcon from '../../assets/icons/payment/card.svg'
import giftIcon from '../../assets/icons/payment/gift.svg'
import emiIcon from '../../assets/icons/payment/emi.svg'
import gpayIcon from '../../assets/icons/payment/gpay.svg'
import paypalIcon from '../../assets/icons/payment/paypal.svg'
import walletIcon from '../../assets/icons/payment/wallet.svg'
import styles from './Checkout.module.css'

const METHOD_ICONS = { card: cardIcon, gift: giftIcon, emi: emiIcon, gpay: gpayIcon, paypal: paypalIcon, wallet: walletIcon }
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']

function useTick(active) {
  const [, setTick] = useState(0)
  useEffect(() => {
    if (!active) return undefined
    const id = setInterval(() => setTick((t) => t + 1), 1000)
    return () => clearInterval(id)
  }, [active])
}

function formatRemaining(ms) {
  const total = Math.max(0, Math.floor(ms / 1000))
  return `${Math.floor(total / 60)}min${total % 60}sec`
}

/**
 * Shared checkout (WP7). MOCK payments: nothing is charged and card details are discarded.
 *
 * holdSlotId: slot to reserve while paying (SRS 5.1.2); null for donations.
 * onPaid(payment) must create the booking and resolve to the result passed to onSuccess.
 */
export default function Checkout({
  heading = 'Payment Options',
  steps,
  amount,
  holdSlotId = null,
  payLabel = 'Pay Now',
  sidebar,
  showProfile = true,
  onPaid,
  onSuccess,
  restartPath,
  restartLabel = 'Choose another time',
  validate, // optional () => error message, checked before paying (e.g. donation amount)
}) {
  const user = useAuth()
  const [expiresAt, setExpiresAt] = useState(null)
  const [holdError, setHoldError] = useState('')
  const [expired, setExpired] = useState(false)
  const [method, setMethod] = useState('card')
  const [card, setCard] = useState({ number: '', name: '', month: '', year: '', cvv: '' })
  const [giftCode, setGiftCode] = useState('')
  const [errors, setErrors] = useState({})
  const [accepted, setAccepted] = useState(false)
  const [paying, setPaying] = useState(false)
  const [payError, setPayError] = useState('')
  const completed = useRef(false)

  // Reserve the slot for the length of the checkout session; free it if the user leaves.
  useEffect(() => {
    if (!holdSlotId || !user) return undefined
    let cancelled = false
    holdSlot(holdSlotId, user.id)
      .then(({ expiresAt: at }) => !cancelled && setExpiresAt(at))
      .catch((err) => !cancelled && setHoldError(err.message))
    return () => {
      cancelled = true
      if (!completed.current) releaseSlot(holdSlotId, user.id)
    }
  }, [holdSlotId, user?.id]) // eslint-disable-line react-hooks/exhaustive-deps

  const remaining = expiresAt ? new Date(expiresAt) - now() : null
  const timedOut = expired || (remaining !== null && remaining <= 0)
  useTick(!!expiresAt && !timedOut)

  const years = Array.from({ length: 10 }, (_, i) => String(now().getFullYear() + i))

  const setCardField = (name) => (e) => {
    setCard((c) => ({ ...c, [name]: e.target.value }))
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: undefined }))
  }

  const handlePay = async (e) => {
    e.preventDefault()
    setPayError('')
    const problem = validate?.()
    if (problem) {
      setPayError(problem)
      return
    }
    let found = {}
    if (method === 'card' || method === 'emi') found = validateCard(card)
    if (method === 'gift' && giftCode.trim().length < 8) found = { gift: 'Enter the 8+ character code on your gift card.' }
    setErrors(found)
    const first = Object.keys(found)[0]
    if (first) {
      e.currentTarget.querySelector(`[name="${first}"]`)?.focus()
      return
    }
    setPaying(true)
    try {
      const payment = await pay({ amount, method, card: method === 'card' || method === 'emi' ? card : undefined })
      const result = await onPaid(payment)
      completed.current = true
      onSuccess(result)
    } catch (err) {
      if (err.code === 'SESSION_EXPIRED') setExpired(true)
      else setPayError(err.message)
      setPaying(false)
    }
  }

  const blocked = holdError || timedOut

  return (
    <div className={styles.layout}>
      <div className={styles.main}>
        <div className={styles.headerBar}>
          <h1 className={styles.heading}>{heading}</h1>
          {expiresAt && !timedOut && (
            <p className={styles.timer} role="timer" aria-live="off">
              The session will expire in: <strong>{formatRemaining(remaining)}</strong>
            </p>
          )}
        </div>

        <ol className={styles.steps}>
          {steps.map((label, i) => {
            const done = i < steps.length - 1
            return (
              <li key={label} className={styles.step} aria-current={done ? undefined : 'step'}>
                {done ? (
                  <span className={styles.stepNumber} aria-hidden="true">
                    ✓
                  </span>
                ) : (
                  <span className={styles.stepNumber}>{i + 1}</span>
                )}
                <span>{label}</span>
                {done && <span className="visually-hidden">(done)</span>}
              </li>
            )
          })}
        </ol>

        {blocked ? (
          <section className={styles.panel}>
            <h2 className={styles.panelTitle}>{timedOut ? 'Session expired' : 'This time is no longer available'}</h2>
            <Alert>
              {timedOut
                ? 'Your checkout session ran out, so the time slot was released for other people. Nothing was charged.'
                : holdError}
            </Alert>
            {restartPath && (
              <div className={styles.payRow}>
                <span />
                <Button variant="blue" to={restartPath}>
                  {restartLabel}
                </Button>
              </div>
            )}
          </section>
        ) : (
          <form className={styles.panel} noValidate onSubmit={handlePay}>
            <h2 className={styles.panelTitle}>Payment Method</h2>
            <div className={styles.methods} role="radiogroup" aria-label="Payment method">
              {PAYMENT_METHODS.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  role="radio"
                  aria-checked={method === m.id}
                  className={method === m.id ? `${styles.method} ${styles.methodActive}` : styles.method}
                  onClick={() => {
                    setMethod(m.id)
                    setErrors({})
                    setPayError('')
                  }}
                >
                  <img src={METHOD_ICONS[m.id]} alt="" height="18" />
                  {m.label}
                </button>
              ))}
            </div>

            <Alert>{payError}</Alert>

            {(method === 'card' || method === 'emi') && (
              <div className={styles.fields}>
                <Field label="Card Number" name="number" inputMode="numeric" autoComplete="off" placeholder="1234 5678 9012 3456" value={card.number} onChange={setCardField('number')} error={errors.number} hint="Demo: any 12–19 digits. A number ending in 0000 is declined." />
                <Field label="Name on Card" name="name" autoComplete="off" value={card.name} onChange={setCardField('name')} error={errors.name} />
                <div className={styles.expiryRow}>
                  <Field label="Expiry Month" as="select" name="month" value={card.month} onChange={setCardField('month')} error={errors.month} options={[{ value: '', label: 'Month' }, ...MONTHS.map((m, i) => ({ value: String(i + 1), label: m }))]} />
                  <Field label="Expiry Year" as="select" name="year" value={card.year} onChange={setCardField('year')} error={errors.year} options={[{ value: '', label: 'Year' }, ...years.map((y) => ({ value: y, label: y }))]} />
                  <Field label="CVV Code" name="cvv" inputMode="numeric" autoComplete="off" maxLength={4} value={card.cvv} onChange={setCardField('cvv')} error={errors.cvv} />
                </div>
                {method === 'emi' && <p className={styles.note}>EMI plans are simulated in this demo: you pay the full amount today.</p>}
              </div>
            )}
            {method === 'gift' && (
              <div className={styles.fields}>
                <Field label="Gift Card Code" name="gift" autoComplete="off" value={giftCode} onChange={(e) => setGiftCode(e.target.value)} error={errors.gift} />
              </div>
            )}
            {['gpay', 'paypal', 'wallet'].includes(method) && (
              <p className={styles.note}>
                {PAYMENT_METHODS.find((m) => m.id === method).label} is simulated in this demo. Nothing leaves this page.
              </p>
            )}

            <label className={styles.terms}>
              <input type="checkbox" checked={accepted} onChange={(e) => setAccepted(e.target.checked)} />
              <span>
                I accept the Fare Rules , the <span className={styles.policy}>Privacy Policy</span>
              </span>
            </label>

            <div className={styles.payRow}>
              <p className={styles.amount}>
                {amount > 0 ? amount : '—'}
                <span>USD</span>
              </p>
              <Button type="submit" variant="blue" disabled={!accepted} loading={paying}>
                {payLabel}
              </Button>
            </div>
            <p className={styles.mockNote}>Mock payment: no money is charged and card details are never saved.</p>
          </form>
        )}
      </div>

      <aside className={styles.sidebar}>
        {showProfile && user && <ProfileCard user={user} />}
        {sidebar}
      </aside>
    </div>
  )
}
