import { fireEvent, screen } from '@testing-library/react'
import { beforeEach } from 'vitest'
import { renderApp } from '../../test/renderApp.jsx'
import { read, resetDemo, setClock, setLatency } from '../../services/db.js'

beforeEach(() => {
  setClock(() => new Date(2026, 10, 8, 7, 0))
  setLatency(0)
  resetDemo()
})

const fill = (label, value) => fireEvent.change(screen.getByLabelText(label), { target: { value } })
const fillCard = () => {
  fill('Card Number', '4242 4242 4242 4242')
  fill('Name on Card', 'Casey Donor')
  fill('Expiry Month', '7')
  fill('Expiry Year', '2028')
  fill('CVV Code', '123')
}

describe('Donations (WP15)', () => {
  it('donates anonymously without an account and records nothing (journey 9, REQ-7-1, 7-2, 7-4)', async () => {
    renderApp('/donate')
    fireEvent.click(screen.getByRole('link', { name: /Donate anonymously/ }))
    expect(await screen.findByRole('heading', { name: 'Make a donation' })).toBeInTheDocument()
    expect(screen.queryByText('Personal Account')).not.toBeInTheDocument() // no profile card
    expect(screen.getByRole('radio', { name: '$25' })).toHaveAttribute('aria-checked', 'true')

    fireEvent.click(screen.getByRole('radio', { name: 'Other' }))
    fireEvent.click(screen.getByRole('checkbox', { name: /I accept/ }))
    fireEvent.click(screen.getByRole('button', { name: 'Donate' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Enter a donation amount greater than $0.')

    fill('Amount (USD)', '40')
    fillCard()
    fireEvent.click(screen.getByRole('button', { name: 'Donate' }))

    expect(await screen.findByRole('heading', { name: 'Thank you for your donation' })).toBeInTheDocument()
    expect(screen.getByText('Anonymous')).toBeInTheDocument()
    expect(screen.getByText('$40')).toBeInTheDocument()
    expect(screen.getByText(/^BCS-DN-\d+$/)).toBeInTheDocument()
    expect(read().bookings).toHaveLength(0)
  })

  it('registered donation requires sign-in and then appears in My Bookings (journey 10, REQ-7-3)', async () => {
    renderApp('/donate/registered')
    expect(await screen.findByRole('heading', { name: 'Sign in' })).toBeInTheDocument()
    fill('Email', 'demo@bcs.test')
    fill('Password', 'demo1234')
    fireEvent.click(screen.getByRole('button', { name: 'Sign in' }))

    expect(await screen.findByRole('heading', { name: 'Make a donation' })).toBeInTheDocument()
    expect(screen.getByText('Personal Account')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('radio', { name: '$50' }))
    fireEvent.click(screen.getByRole('radio', { name: /Paypal/ }))
    fireEvent.click(screen.getByRole('checkbox', { name: /I accept/ }))
    fireEvent.click(screen.getByRole('button', { name: 'Donate' }))

    expect(await screen.findByRole('heading', { name: 'Thank you for your donation' })).toBeInTheDocument()
    expect(screen.getByText('Jordan Rivera · Registered donor')).toBeInTheDocument()
    expect(screen.getByText('$50')).toBeInTheDocument()

    fireEvent.click(screen.getAllByRole('link', { name: 'My Bookings' })[0])
    expect(await screen.findByRole('heading', { name: 'My Bookings', level: 1 })).toBeInTheDocument()
    expect(await screen.findByText('Donation', { selector: 'p' })).toBeInTheDocument() // list loads async
  })
})
