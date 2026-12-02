import { useState } from 'react'
import { Link, Navigate, useLocation } from 'react-router-dom'
import BackButton from '../../components/BackButton.jsx'
import Button from '../../components/form/Button.jsx'
import Field from '../../components/form/Field.jsx'
import { Alert, FormActions, FormCard, FormRow } from '../../components/form/FormCard.jsx'
import { rules, useForm } from '../../components/form/useForm.js'
import { signUp } from '../../services/auth.js'
import { useAuth } from '../../auth/useAuth.js'
import { useReturnPath, useReturnToOrigin } from '../../auth/useReturnPath.js'
import styles from './Auth.module.css'

const matchesPassword = (v, all) => (v === all.password ? '' : 'Passwords don’t match.')

export default function SignUp() {
  const location = useLocation()
  const returnPath = useReturnPath()
  const returnToOrigin = useReturnToOrigin()
  const user = useAuth()
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState('')
  const form = useForm(
    { name: '', email: '', phone: '', password: '', confirm: '' },
    {
      name: [rules.required('Enter your full name.')],
      email: [rules.required('Enter your email.'), rules.email()],
      phone: [rules.phone()],
      password: [rules.required('Choose a password.'), rules.minLength(8, 'Use at least 8 characters.')],
      confirm: [rules.required('Re-enter your password.'), matchesPassword],
    },
  )

  if (user && !submitting) return <Navigate to={returnPath} replace state={location.state?.from?.state} />

  const onSubmit = form.handleSubmit(async ({ name, email, phone, password }) => {
    setSubmitting(true)
    setFormError('')
    try {
      await signUp({ name, email, phone, password })
      returnToOrigin()
    } catch (err) {
      setFormError(err.message)
      setSubmitting(false)
    }
  })

  return (
    <>
      <BackButton />
      <FormCard title="Create an account" subtitle="One account for bookings, classes and volunteering." width={560}>
        <form className={styles.form} noValidate onSubmit={onSubmit}>
          <Alert>{formError}</Alert>
          <Field label="Full name" autoComplete="name" {...form.field('name')} />
          <FormRow>
            <Field label="Email" type="email" autoComplete="email" {...form.field('email')} />
            <Field label="Phone (optional)" type="tel" autoComplete="tel" {...form.field('phone')} />
          </FormRow>
          <FormRow>
            <Field label="Password" type="password" autoComplete="new-password" hint="At least 8 characters." {...form.field('password')} />
            <Field label="Confirm password" type="password" autoComplete="new-password" {...form.field('confirm')} />
          </FormRow>
          <FormActions>
            <Button type="submit" loading={submitting}>
              Create account
            </Button>
          </FormActions>
        </form>
        <p className={styles.switch}>
          Already have an account?{' '}
          <Link to="/sign-in" state={location.state} className={styles.link}>
            Sign in
          </Link>
        </p>
        <p className={styles.demo}>
          Demo only: accounts are simulated and stored in this browser. Don’t use a real password.
        </p>
      </FormCard>
    </>
  )
}
