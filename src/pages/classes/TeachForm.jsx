import { useLocation, useNavigate } from 'react-router-dom'
import BackButton from '../../components/BackButton.jsx'
import Button from '../../components/form/Button.jsx'
import Field from '../../components/form/Field.jsx'
import { FormActions, FormCard, FormRow, FormSection } from '../../components/form/FormCard.jsx'
import { rules, useForm } from '../../components/form/useForm.js'
import { useAuth } from '../../auth/useAuth.js'
import { CLASS_CATEGORIES } from '../../services/seed.js'

/** Figma Teach-Form (2035:102), REQ-4-3. */
export default function TeachForm() {
  const user = useAuth()
  const navigate = useNavigate()
  const saved = useLocation().state?.application
  const form = useForm(
    saved ?? { name: user.name, email: user.email, phone: user.phone ?? '', title: '', category: '', description: '', materials: '', experience: '' },
    {
      name: [rules.required('Enter your full name.')],
      email: [rules.required('Enter your email.'), rules.email()],
      phone: [rules.required('Enter a phone number.'), rules.phone()],
      title: [rules.required('Give your class a title.')],
      category: [rules.required('Choose a category.')],
      description: [rules.required('Describe your class.')],
      experience: [rules.required('Tell us about your experience.')],
    },
  )

  const onSubmit = form.handleSubmit((values) => navigate('/classes/teach/availability', { state: { application: values } }))

  return (
    <>
      <BackButton fallback="/classes" />
      <FormCard title="Apply to teach" subtitle="Tell us about yourself and the class you’d like to run. Teaching is voluntary — we provide the room.">
        <form noValidate onSubmit={onSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
          <FormSection title="About you">
            <FormRow>
              <Field label="Full name" autoComplete="name" {...form.field('name')} />
              <Field label="Email" type="email" autoComplete="email" {...form.field('email')} />
            </FormRow>
            <Field label="Phone" type="tel" autoComplete="tel" {...form.field('phone')} />
          </FormSection>
          <FormSection title="Your class">
            <FormRow>
              <Field label="Class title" placeholder="e.g. Intro to Sketching" {...form.field('title')} />
              <Field label="Category" as="select" options={[{ value: '', label: 'Choose…' }, ...CLASS_CATEGORIES.map((c) => ({ value: c.id, label: c.label }))]} {...form.field('category')} />
            </FormRow>
            <Field label="Description" as="textarea" {...form.field('description')} />
            <Field label="Materials needed (optional)" placeholder="e.g. sketchbooks, pencils, erasers" {...form.field('materials')} />
          </FormSection>
          <FormSection title="Experience">
            <Field label="Teaching or related experience" as="textarea" placeholder="Tell us briefly about your experience…" {...form.field('experience')} />
          </FormSection>
          <FormActions>
            <Button type="submit">Next</Button>
          </FormActions>
        </form>
      </FormCard>
    </>
  )
}
