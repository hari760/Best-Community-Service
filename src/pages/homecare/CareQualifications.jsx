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
import { careTypeLabel } from './careText.js'

const EXPERIENCE = ['Less than 1 year', '1–2 years', '3–5 years', '5+ years']

/** Figma Care-Qualifications (2052:369), REQ-6-4. Certificate checks are SIMULATED; approval is instant. */
export default function CareQualifications() {
  const { state } = useLocation()
  const navigate = useNavigate()
  const user = useAuth()
  const [formError, setFormError] = useState('')
  const [busy, setBusy] = useState(false)
  const form = useForm(
    { name: user.name, email: user.email, phone: user.phone ?? '', certifications: '', years: '', experience: '' },
    {
      name: [rules.required('Enter your full name.')],
      email: [rules.required('Enter your email.'), rules.email()],
      phone: [rules.required('Enter a phone number.'), rules.phone()],
      certifications: [rules.required('List your certifications, or write “None”.')],
      years: [rules.required('Choose your years of caregiving experience.')],
    },
  )
  if (!state?.slotIds?.length) return <Navigate to="/home-care/provide" replace />
  const { careType, slotIds } = state

  const onSubmit = form.handleSubmit(async (v) => {
    setBusy(true)
    setFormError('')
    const visits = slotIds
      .map(parseSlotId)
      .sort((a, b) => a.date.localeCompare(b.date) || a.start - b.start)
      .map((s, i) => ({ label: `Visit ${i + 1}`, value: slotLabel(s.date, s.start, SCHEDULES.care.windows.find(([st]) => st === s.start)[1]) }))
    try {
      const application = await createApplication({
        userId: user.id,
        type: 'care',
        slotIds,
        title: `Caregiver · ${careTypeLabel(careType)}`,
        summary: [{ label: 'Care type', value: careTypeLabel(careType) }, ...visits, { label: 'Certifications', value: v.certifications.trim() }],
      })
      navigate(`/bookings/${application.ref}`, { replace: true, state: { booking: application } })
    } catch (err) {
      setFormError(err.message)
      setBusy(false)
    }
  })

  return (
    <>
      <BackButton fallback="/home-care/provide" />
      <FormCard title="Your qualifications" subtitle="Tell us about your caregiving background. All caregivers are volunteers.">
        <form noValidate onSubmit={onSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
          {formError && (
            <Alert>
              {formError}{' '}
              <Link to="/home-care/provide" state={{ careType, slotIds }}>
                Pick different visits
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
          <FormSection title="Qualifications">
            <Field label="Certifications" placeholder="e.g. CNA, Home Health Aide, First Aid" {...form.field('certifications')} />
            <Field label="Years of caregiving experience" as="select" options={[{ value: '', label: 'Choose…' }, ...EXPERIENCE.map((e) => ({ value: e, label: e }))]} {...form.field('years')} />
          </FormSection>
          <FormSection title="Experience">
            <Field label="Tell us about your caregiving experience (optional)" as="textarea" placeholder="e.g. cared for a grandparent, worked at a senior center…" {...form.field('experience')} />
          </FormSection>
          <p style={{ fontSize: 12 }}>Demo: certificate checks and background checks are simulated and approved instantly.</p>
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
