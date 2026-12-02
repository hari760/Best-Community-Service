import { useState } from 'react'
import BackButton from '../../components/BackButton.jsx'
import Button from '../../components/form/Button.jsx'
import Field from '../../components/form/Field.jsx'
import { Alert, FormActions, FormCard, FormRow } from '../../components/form/FormCard.jsx'
import { rules, useForm } from '../../components/form/useForm.js'
import { useAuth } from '../../auth/useAuth.js'
import { updateProfile } from '../../services/auth.js'

/** P-04: view and edit the (mock) account. WBS 1.2.1, 1.2.2. */
export default function Profile() {
  const user = useAuth()
  const [saved, setSaved] = useState(false)
  const [formError, setFormError] = useState('')
  const [busy, setBusy] = useState(false)
  const form = useForm(
    { name: user.name, email: user.email, phone: user.phone ?? '' },
    {
      name: [rules.required('Enter your full name.')],
      email: [rules.required('Enter your email.'), rules.email()],
      phone: [rules.phone()],
    },
  )

  const onSubmit = form.handleSubmit(async (values) => {
    setBusy(true)
    setSaved(false)
    setFormError('')
    try {
      await updateProfile(values)
      setSaved(true)
    } catch (err) {
      setFormError(err.message)
    }
    setBusy(false)
  })

  return (
    <>
      <BackButton />
      <FormCard title="Your profile" subtitle="These details fill in your bookings and volunteer forms." width={640}>
        <form noValidate onSubmit={onSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          {saved && <Alert tone="info">Profile saved.</Alert>}
          <Alert>{formError}</Alert>
          <Field label="Full name" autoComplete="name" {...form.field('name')} />
          <FormRow>
            <Field label="Email" type="email" autoComplete="email" {...form.field('email')} />
            <Field label="Phone (optional)" type="tel" autoComplete="tel" {...form.field('phone')} />
          </FormRow>
          <p style={{ fontSize: 12 }}>Account type: Personal account (demo). Accounts are simulated and stored only in this browser.</p>
          <FormActions>
            <Button variant="outline" to="/my-bookings">
              My Bookings
            </Button>
            <Button type="submit" loading={busy}>
              Save changes
            </Button>
          </FormActions>
        </form>
      </FormCard>
    </>
  )
}
