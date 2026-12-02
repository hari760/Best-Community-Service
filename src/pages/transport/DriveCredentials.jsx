import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import BackButton from '../../components/BackButton.jsx'
import Button from '../../components/form/Button.jsx'
import Field from '../../components/form/Field.jsx'
import { Alert, FormActions, FormCard, FormRow, FormSection } from '../../components/form/FormCard.jsx'
import { rules, useForm } from '../../components/form/useForm.js'
import { useAuth } from '../../auth/useAuth.js'
import { createApplication } from '../../services/bookings.js'
import { parseSlotId } from '../../services/slots.js'
import { SCHEDULES } from '../../services/seed.js'
import { slotLabel } from '../../services/dates.js'
import { now } from '../../services/db.js'

const STATES = ['Iowa', 'California', 'Illinois', 'Minnesota', 'Missouri', 'Nebraska', 'Wisconsin', 'Other']
const YEARS_DRIVING = ['Less than 2 years', '2–5 years', '5–10 years', '10+ years']
const expiryRule = (v) => {
  const m = /^(0[1-9]|1[0-2])\s*\/\s*(\d{4})$/.exec(v ?? '')
  if (!m) return 'Use MM / YYYY, e.g. 08 / 2029.'
  const today = now()
  const expired = Number(m[2]) < today.getFullYear() || (Number(m[2]) === today.getFullYear() && Number(m[1]) < today.getMonth() + 1)
  return expired ? 'This licence has expired.' : ''
}
const yearRule = (v) => (/^(19[89]\d|20[0-3]\d)$/.test(v ?? '') ? '' : 'Enter a 4-digit year.')

/** Figma Drive-Credentials (2046:363), REQ-5-5. Licence and background checks are SIMULATED. */
export default function DriveCredentials() {
  const { state } = useLocation()
  const navigate = useNavigate()
  const user = useAuth()
  const [formError, setFormError] = useState('')
  const [busy, setBusy] = useState(false)
  const form = useForm(
    { name: user.name, email: user.email, phone: user.phone ?? '', license: '', licenseState: '', expiry: '', yearsDriving: '', vehicle: '', vehicleYear: '', plate: '', seats: '' },
    {
      name: [rules.required('Enter your full name.')],
      email: [rules.required('Enter your email.'), rules.email()],
      phone: [rules.required('Enter a phone number.'), rules.phone()],
      license: [rules.required('Enter your licence number.'), rules.minLength(5, 'Licence number looks too short.')],
      licenseState: [rules.required('Choose the issuing state.')],
      expiry: [rules.required('Enter the expiry date.'), expiryRule],
      yearsDriving: [rules.required('Choose how long you’ve been driving.')],
      vehicle: [rules.required('Enter the make and model.')],
      vehicleYear: [rules.required('Enter the vehicle year.'), yearRule],
      plate: [rules.required('Enter the plate number.')],
      seats: [rules.required('Choose the number of passenger seats.')],
    },
  )
  const slotIds = state?.slotIds
  if (!slotIds?.length) return <Navigate to="/transport/drive" replace />

  const onSubmit = form.handleSubmit(async (v) => {
    setBusy(true)
    setFormError('')
    const shifts = slotIds
      .map(parseSlotId)
      .sort((a, b) => a.date.localeCompare(b.date) || a.start - b.start)
      .map((s, i) => ({ label: `Shift ${i + 1}`, value: slotLabel(s.date, s.start, SCHEDULES.rides.windows.find(([st]) => st === s.start)[1]) }))
    const last4 = v.license.replace(/\s/g, '').slice(-4)
    try {
      const application = await createApplication({
        userId: user.id,
        type: 'drive',
        slotIds,
        title: 'Volunteer driver',
        summary: [...shifts, { label: 'Vehicle', value: `${v.vehicle} ${v.vehicleYear}` }, { label: 'License', value: `${v.licenseState} · ••••${last4}` }],
      })
      navigate(`/bookings/${application.ref}`, { replace: true, state: { booking: application } })
    } catch (err) {
      setFormError(err.message)
      setBusy(false)
    }
  })

  return (
    <>
      <BackButton fallback="/transport/drive" />
      <FormCard title="Your driver details" subtitle="We need a few details to keep riders safe. All drivers are volunteers.">
        <form noValidate onSubmit={onSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
          {formError && (
            <Alert>
              {formError}{' '}
              <Link to="/transport/drive" state={{ slotIds }}>
                Pick different times
              </Link>
            </Alert>
          )}
          <FormSection title="About you">
            <FormRow>
              <Field label="Full name" autoComplete="name" {...form.field('name')} />
              <Field label="Email" type="email" autoComplete="email" {...form.field('email')} />
            </FormRow>
            <Field label="Phone" type="tel" autoComplete="tel" {...form.field('phone')} />
          </FormSection>
          <FormSection title="Driver’s license">
            <FormRow>
              <Field label="License number" autoComplete="off" {...form.field('license')} />
              <Field label="State" as="select" options={[{ value: '', label: 'Choose…' }, ...STATES.map((s) => ({ value: s, label: s }))]} {...form.field('licenseState')} />
            </FormRow>
            <FormRow>
              <Field label="Expiry date" placeholder="MM / YYYY" {...form.field('expiry')} />
              <Field label="Years driving" as="select" options={[{ value: '', label: 'Choose…' }, ...YEARS_DRIVING.map((s) => ({ value: s, label: s }))]} {...form.field('yearsDriving')} />
            </FormRow>
          </FormSection>
          <FormSection title="Vehicle">
            <FormRow>
              <Field label="Make & model" placeholder="e.g. Toyota Corolla" {...form.field('vehicle')} />
              <Field label="Year" inputMode="numeric" placeholder="e.g. 2019" {...form.field('vehicleYear')} />
            </FormRow>
            <FormRow>
              <Field label="Plate number" {...form.field('plate')} />
              <Field label="Passenger seats" as="select" options={[{ value: '', label: 'Choose…' }, ...[1, 2, 3, 4, 5, 6].map((n) => ({ value: String(n), label: String(n) }))]} {...form.field('seats')} />
            </FormRow>
          </FormSection>
          <p style={{ fontSize: 12 }}>Demo: licence verification and background checks are simulated and approved instantly. Only the last 4 digits of your licence are shown on the confirmation.</p>
          <FormActions>
            <Button type="submit" loading={busy}>
              Submit
            </Button>
          </FormActions>
        </form>
      </FormCard>
    </>
  )
}
