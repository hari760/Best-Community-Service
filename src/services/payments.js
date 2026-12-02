// MOCK payments. Nothing is charged and no card data is stored or sent anywhere (REQ-2-6).
import { ServiceError, now, respond } from './db.js'

// Union of Scope Baseline (credit, debit, online) and SRS REQ-2-5 / Figma tabs.
export const PAYMENT_METHODS = [
  { id: 'card', label: 'Credit/Debit Card' },
  { id: 'gift', label: 'Gift Card' },
  { id: 'emi', label: 'EMI on Credit/Debit Card' },
  { id: 'gpay', label: 'Google Pay' },
  { id: 'paypal', label: 'Paypal' },
  { id: 'wallet', label: 'Wallet' },
]

// Demo trigger for the "payment failed" error state: any card number ending in 0000.
export const DECLINE_SUFFIX = '0000'

/** Returns a map of field -> error message (empty object when valid). */
export function validateCard({ number = '', name = '', month = '', year = '', cvv = '' }) {
  const errors = {}
  const digits = number.replace(/\s|-/g, '')
  if (!/^\d{12,19}$/.test(digits)) errors.number = 'Enter a valid card number.'
  if (!name.trim()) errors.name = 'Enter the name on the card.'
  if (!month) errors.month = 'Choose a month.'
  if (!year) errors.year = 'Choose a year.'
  if (month && year) {
    const today = now()
    const expired =
      Number(year) < today.getFullYear() ||
      (Number(year) === today.getFullYear() && Number(month) < today.getMonth() + 1)
    if (expired) errors.year = 'This card has expired.'
  }
  if (!/^\d{3,4}$/.test(cvv)) errors.cvv = 'Enter the 3 or 4 digit CVV.'
  return errors
}

/** Simulated payment. Card details are checked for format only, then discarded. */
export function pay({ amount, method, card }) {
  return respond(() => {
    if (!(amount > 0)) throw new ServiceError('INVALID', 'Nothing to pay.')
    if (!PAYMENT_METHODS.some((m) => m.id === method)) throw new ServiceError('INVALID', 'Choose a payment method.')
    if (method === 'card' || method === 'emi') {
      const errors = validateCard(card || {})
      if (Object.keys(errors).length) throw new ServiceError('INVALID_CARD', 'Check your card details.')
      if (card.number.replace(/\s|-/g, '').endsWith(DECLINE_SUFFIX))
        throw new ServiceError('DECLINED', 'Payment was declined. Try another card or payment method.')
    }
    return { paymentId: `PAY-${now().getTime().toString(36).toUpperCase()}`, amount, method }
  })
}
