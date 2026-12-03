import { useState } from 'react'
import { act, fireEvent, render, screen } from '@testing-library/react'
import Field from './Field.jsx'
import Stepper from './Stepper.jsx'
import Button from './Button.jsx'
import { rules, useForm } from './useForm.js'

function DemoForm({ onSubmit }) {
  const form = useForm(
    { name: '', email: '', category: '' },
    {
      name: [rules.required('Enter your full name.')],
      email: [rules.required('Enter your email.'), rules.email()],
      category: [rules.required('Choose a category.')],
    },
  )
  return (
    <form noValidate onSubmit={form.handleSubmit(onSubmit)}>
      <Field label="Full name" {...form.field('name')} />
      <Field label="Email" type="email" {...form.field('email')} />
      <Field
        label="Category"
        as="select"
        options={[
          { value: '', label: 'Choose…' },
          { value: 'arts', label: 'Arts & crafts' },
        ]}
        {...form.field('category')}
      />
      <Button type="submit">Next</Button>
    </form>
  )
}

describe('form kit (WP5, REQ-2-8)', () => {
  it('shows inline errors for empty required fields and blocks submit', () => {
    const onSubmit = vi.fn()
    render(<DemoForm onSubmit={onSubmit} />)
    fireEvent.click(screen.getByRole('button', { name: 'Next' }))

    expect(onSubmit).not.toHaveBeenCalled()
    const name = screen.getByLabelText('Full name')
    expect(name).toHaveAttribute('aria-invalid', 'true')
    expect(name).toHaveAccessibleDescription('Enter your full name.')
    expect(screen.getByText('Choose a category.')).toBeInTheDocument()
    expect(name).toHaveFocus()
  })

  it('validates email format and clears errors once fixed', () => {
    const onSubmit = vi.fn()
    render(<DemoForm onSubmit={onSubmit} />)
    fireEvent.change(screen.getByLabelText('Full name'), { target: { value: 'Casey' } })
    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'not-an-email' } })
    fireEvent.change(screen.getByLabelText('Category'), { target: { value: 'arts' } })
    fireEvent.click(screen.getByRole('button', { name: 'Next' }))
    expect(screen.getByText('Enter a valid email address.')).toBeInTheDocument()

    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'casey@example.test' } })
    expect(screen.queryByText('Enter a valid email address.')).not.toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Next' }))
    expect(onSubmit).toHaveBeenCalledWith({ name: 'Casey', email: 'casey@example.test', category: 'arts' })
  })

  it('stepper stays within its bounds', () => {
    function Wrapper() {
      const [v, setV] = useState(1)
      return <Stepper label="Number of guests to cater" value={v} onChange={setV} min={0} max={2} />
    }
    render(<Wrapper />)
    const plus = screen.getByRole('button', { name: 'Increase number of guests to cater' })
    fireEvent.click(plus)
    expect(screen.getByText('2')).toBeInTheDocument()
    expect(plus).toBeDisabled()
    fireEvent.click(screen.getByRole('button', { name: 'Decrease number of guests to cater' }))
    fireEvent.click(screen.getByRole('button', { name: 'Decrease number of guests to cater' }))
    expect(screen.getByText('0')).toBeInTheDocument()
  })

  it('stepper counts every click even when clicks arrive in one batch (QA regression)', () => {
    function Wrapper() {
      const [v, setV] = useState(0)
      return <Stepper label="Number of guests to cater" value={v} onChange={setV} min={0} max={200} step={5} />
    }
    render(<Wrapper />)
    const plus = screen.getByRole('button', { name: 'Increase number of guests to cater' })
    act(() => {
      for (let i = 0; i < 16; i += 1) plus.click()
    })
    expect(screen.getByText('80')).toBeInTheDocument()
  })

  it('loading buttons are disabled and announce busy', () => {
    render(<Button loading>Pay Now</Button>)
    const btn = screen.getByRole('button', { name: 'Please wait…' })
    expect(btn).toBeDisabled()
    expect(btn).toHaveAttribute('aria-busy', 'true')
  })
})
