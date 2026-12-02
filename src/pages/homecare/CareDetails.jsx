import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import BackButton from '../../components/BackButton.jsx'
import Button from '../../components/form/Button.jsx'
import Field from '../../components/form/Field.jsx'
import { rules, useForm } from '../../components/form/useForm.js'
import { PRICES } from '../../services/seed.js'
import { formatRange, longDate, shortDate } from '../../services/dates.js'
import { careTypeLabel, visitName } from './careText.js'
import layout from '../../styles/BookingLayout.module.css'
import styles from './HomeCare.module.css'

const ageRule = (v) => {
  const n = Number(v)
  return Number.isInteger(n) && n > 0 && n < 120 ? '' : 'Enter an age between 1 and 119.'
}

/** Figma Care-Details (86:104), REQ-6-2. Allergies go in the optional notes (scope decision). */
export default function CareDetails() {
  const { state } = useLocation()
  const navigate = useNavigate()
  const form = useForm(
    state?.recipient ?? { name: '', age: '', address: '', phone: '', notes: '' },
    {
      name: [rules.required('Enter the full name of the person receiving care.')],
      age: [rules.required('Enter their age.'), ageRule],
      address: [rules.required('Enter the home address for the visit.')],
      phone: [rules.required('Enter a phone number.'), rules.phone()],
    },
  )
  if (!state?.slot) return <Navigate to="/home-care/book" replace />
  const { slot, careType } = state

  const onSubmit = form.handleSubmit((recipient) =>
    navigate('/home-care/book/checkout', { state: { slot, careType, recipient: { ...recipient, name: recipient.name.trim(), notes: recipient.notes.trim() } } }),
  )

  return (
    <div className={layout.page}>
      <BackButton fallback="/home-care/book" />
      <div className={layout.columns}>
        <form className={layout.main} noValidate onSubmit={onSubmit}>
          <section className={layout.card} aria-labelledby="visit-heading">
            <h1 id="visit-heading" className={layout.cardTitle}>
              {visitName(slot.start)} <span className={styles.typeTag}>{careTypeLabel(careType)}</span>
            </h1>
            <dl className={styles.facts}>
              <div>
                <dt>Date</dt>
                <dd>{longDate(slot.date)}</dd>
              </div>
              <div>
                <dt>Time</dt>
                <dd>{formatRange(slot.start, slot.end)} (3 hrs)</dd>
              </div>
              <div>
                <dt>Care type</dt>
                <dd>{careTypeLabel(careType)}</dd>
              </div>
            </dl>
          </section>

          <section className={layout.card} aria-labelledby="recipient-heading">
            <h2 id="recipient-heading" className={layout.cardTitle}>
              About the person receiving care
            </h2>
            <div className={layout.row}>
              <Field label="Full name" autoComplete="off" {...form.field('name')} />
              <Field label="Age" inputMode="numeric" {...form.field('age')} />
            </div>
            <Field label="Home address" autoComplete="street-address" {...form.field('address')} />
            <Field label="Phone" type="tel" {...form.field('phone')} />
            <Field
              label="Care needs & notes (optional)"
              as="textarea"
              placeholder="e.g. hard of hearing, prefers afternoon tea, allergic to peanuts, uses a wheelchair"
              hint="Include allergies, mobility aids and the activities they need help with, so the caregiver can prepare."
              {...form.field('notes')}
            />
          </section>

          <div className={layout.continueRow}>
            <Button type="submit" size="lg">
              Continue
            </Button>
          </div>
        </form>

        <aside className={layout.sidebar} aria-labelledby="care-summary-heading">
          <h2 id="care-summary-heading" className={layout.sideTitle}>
            Booking Summary
          </h2>
          <dl className={layout.summaryList}>
            <div>
              <dt>Date</dt>
              <dd>{shortDate(slot.date)}</dd>
            </div>
            <div>
              <dt>Time</dt>
              <dd>{formatRange(slot.start, slot.end)}</dd>
            </div>
            <div>
              <dt>Care type</dt>
              <dd>{careTypeLabel(careType)}</dd>
            </div>
            <div className={layout.divider} />
            <div>
              <dt>Total</dt>
              <dd>${PRICES.careVisit}</dd>
            </div>
          </dl>
          <p className={layout.total}>
            {PRICES.careVisit}
            <span>USD</span>
          </p>
        </aside>
      </div>
    </div>
  )
}
