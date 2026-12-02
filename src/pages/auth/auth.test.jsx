import { fireEvent, screen } from '@testing-library/react'
import { beforeEach } from 'vitest'
import { renderApp } from '../../test/renderApp.jsx'
import { resetDemo, setLatency } from '../../services/db.js'

beforeEach(() => {
  setLatency(0)
  resetDemo()
})

const fill = (label, value) => fireEvent.change(screen.getByLabelText(label), { target: { value } })

describe('mock accounts and sign-in gate (WP4: P-01, P-02, P-03, P-05)', () => {
  it('redirects a signed-out user to sign-in, then back to the page they wanted', async () => {
    renderApp('/my-bookings')
    expect(await screen.findByRole('heading', { name: 'Sign in' })).toBeInTheDocument()
    expect(screen.getByText(/please sign in to continue/i)).toBeInTheDocument()

    fill('Email', 'demo@bcs.test')
    fill('Password', 'demo1234')
    fireEvent.click(screen.getByRole('button', { name: 'Sign in' }))

    expect(await screen.findByRole('heading', { name: 'My Bookings' })).toBeInTheDocument()
    expect(screen.getByText('Hi, Jordan')).toBeInTheDocument()
  })

  it('shows an error for a wrong password', async () => {
    renderApp('/sign-in')
    fill('Email', 'demo@bcs.test')
    fill('Password', 'wrong-password')
    fireEvent.click(screen.getByRole('button', { name: 'Sign in' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Email or password is incorrect.')
  })

  it('validates the sign-up form inline, then creates an account and signs in', async () => {
    renderApp('/sign-up')
    fireEvent.click(screen.getByRole('button', { name: 'Create account' }))
    expect(screen.getByText('Enter your full name.')).toBeInTheDocument()

    fill('Full name', 'Casey Test')
    fill('Email', 'casey@example.test')
    fill('Password', 'password1')
    fill('Confirm password', 'password2')
    fireEvent.click(screen.getByRole('button', { name: 'Create account' }))
    expect(screen.getByText('Passwords don’t match.')).toBeInTheDocument()

    fill('Confirm password', 'password1')
    fireEvent.click(screen.getByRole('button', { name: 'Create account' }))
    expect(await screen.findByText('Hi, Casey')).toBeInTheDocument()
  })

  it('signs out from the nav bar', async () => {
    renderApp('/sign-in')
    fill('Email', 'demo@bcs.test')
    fill('Password', 'demo1234')
    fireEvent.click(screen.getByRole('button', { name: 'Sign in' }))
    fireEvent.click(await screen.findByRole('button', { name: 'Sign out' }))
    expect(await screen.findByRole('link', { name: 'Sign in' })).toBeInTheDocument()
  })
})
