import { useState } from 'react'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/** Reusable validation rules. Each returns an error message or '' when valid. */
export const rules = {
  required: (msg = 'This field is required.') => (v) => (String(v ?? '').trim() ? '' : msg),
  email: (msg = 'Enter a valid email address.') => (v) => (!v || EMAIL_RE.test(String(v).trim()) ? '' : msg),
  minLength: (n, msg) => (v) => (!v || String(v).length >= n ? '' : msg || `Must be at least ${n} characters.`),
  phone: (msg = 'Enter a valid phone number.') => (v) => (!v || /^[\d\s()+-]{7,}$/.test(v) ? '' : msg),
  positive: (msg = 'Enter an amount greater than $0.') => (v) => (Number(v) > 0 ? '' : msg),
}

/**
 * Small form helper: values, inline errors and submit handling (REQ-2-8).
 * schema: { fieldName: [rule, rule, ...] }
 * On a failed submit, focus moves to the first invalid field.
 */
export function useForm(initialValues, schema = {}) {
  const [values, setValues] = useState(initialValues)
  const [errors, setErrors] = useState({})

  const validateField = (name, value, all) => {
    for (const rule of schema[name] ?? []) {
      const msg = rule(value, all)
      if (msg) return msg
    }
    return ''
  }

  const validate = (all = values) => {
    const next = {}
    for (const name of Object.keys(schema)) {
      const msg = validateField(name, all[name], all)
      if (msg) next[name] = msg
    }
    setErrors(next)
    return next
  }

  const setValue = (name, value) => {
    setValues((prev) => ({ ...prev, [name]: value }))
    // Clear a field's error as soon as the user fixes it.
    if (errors[name]) {
      setErrors((prev) => {
        const msg = validateField(name, value, { ...values, [name]: value })
        const copy = { ...prev }
        if (msg) copy[name] = msg
        else delete copy[name]
        return copy
      })
    }
  }

  /** Spread onto <Field>: value, onChange, error. */
  const field = (name) => ({
    name,
    value: values[name] ?? '',
    onChange: (e) => setValue(name, e.target.type === 'checkbox' ? e.target.checked : e.target.value),
    error: errors[name],
  })

  const handleSubmit = (onValid) => (e) => {
    e?.preventDefault()
    const found = validate()
    const first = Object.keys(found)[0]
    if (first) {
      e?.currentTarget?.querySelector(`[name="${first}"]`)?.focus()
      return
    }
    return onValid(values)
  }

  return { values, errors, setValue, setErrors, field, validate, handleSubmit }
}
