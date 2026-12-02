import { useState } from 'react'
import { Link, Navigate, useLocation } from 'react-router-dom'
import BackButton from '../../components/BackButton.jsx'
import Button from '../../components/form/Button.jsx'
import Field from '../../components/form/Field.jsx'
import { Alert, FormActions, FormCard } from '../../components/form/FormCard.jsx'
import { rules, useForm } from '../../components/form/useForm.js'
import { signIn } from '../../services/auth.js'
import { useAuth } from '../../auth/useAuth.js'
import { useReturnPath, useReturnToOrigin } from '../../auth/useReturnPath.js'
import styles from './Auth.module.css'

export default function SignIn() {
  const location = useLocation()
  const returnPath = useReturnPath()
  const returnToOrigin = useReturnToOrigin()
  const user = useAuth()
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState('')
  const form = useForm(
    { email: '', password: '' },
    {
      email: [rules.required('Enter your email.'), rules.email()],
      password: [rules.required('Enter your password.')],
    },
  )

  if (user && !submitting) return <Navigate to={returnPath} replace state={location.state?.from?.state} />

  const onSubmit = form.handleSubmit(async (values) => {
    setSubmitting(true)
    setFormError('')
    try {
      await signIn(values)
      returnToOrigin()
    } catch (err) {
      setFormError(err.message)
      setSubmitting(false)
    }
  })

  return (
    <>
      <BackButton />
      <FormCard title="Sign in" subtitle="Sign in to book, pay or volunteer." width={480}>
        {location.state?.from && <Alert tone="info">Please sign in to continue. We’ll bring you right back.</Alert>}
        <form className={styles.form} noValidate onSubmit={onSubmit}>
          <Alert>{formError}</Alert>
          <Field label="Email" type="email" autoComplete="email" {...form.field('email')} />
          <Field label="Password" type="password" autoComplete="current-password" {...form.field('password')} />
          <FormActions>
            <Button type="submit" loading={submitting}>
              Sign in
            </Button>
          </FormActions>
        </form>
        <p className={styles.switch}>
          New here?{' '}
          <Link to="/sign-up" state={location.state} className={styles.link}>
            Create an account
          </Link>
        </p>
        <p className={styles.demo}>
          Demo account: <strong>demo@bcs.test</strong> / <strong>demo1234</strong>. Accounts are simulated and stored
          only in this browser. Don’t use a real password.
        </p>
      </FormCard>
    </>
  )
}
