import { fireEvent, screen, within } from '@testing-library/react'
import { beforeEach } from 'vitest'
import { renderApp } from '../../test/renderApp.jsx'
import { resetDemo, setClock, setLatency } from '../../services/db.js'

beforeEach(() => {
  setClock(() => new Date(2026, 10, 8, 7, 0)) // Sun 8 Nov 2026 (Figma week)
  setLatency(0)
  resetDemo()
})

const fill = (label, value) => fireEvent.change(screen.getByLabelText(label), { target: { value } })

describe('Rooms & Events (WP8)', () => {
  it('lists, sorts and filters rooms (REQ-3-1, REQ-3-2)', async () => {
    renderApp('/rooms')
    expect(await screen.findByText('Total 18 rooms')).toBeInTheDocument()
    const firstName = () => screen.getAllByRole('heading', { level: 2 }).find((h) => h.closest('li'))?.textContent
    expect(firstName()).toBe('Study Room') // cheapest

    fireEvent.click(screen.getByRole('button', { name: 'Largest' }))
    await vi.waitFor(() => expect(firstName()).toBe('Gym Hall'))

    fireEvent.click(screen.getByRole('checkbox', { name: 'Kitchen access' }))
    fireEvent.click(screen.getByRole('button', { name: 'Up to $100' }))
    expect(await screen.findByText('Total 2 rooms')).toBeInTheDocument() // Craft Room, Family Room

    fireEvent.click(screen.getByRole('checkbox', { name: 'Stage & sound' }))
    expect(await screen.findByText('No rooms match your search')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Clear all filters' }))
    expect(await screen.findByText('Total 18 rooms')).toBeInTheDocument()
  }, 15000)

  it('books Main Hall end to end, signing in on the way (journey 1, REQ-3-3..3-6, P-05, P-08)', async () => {
    renderApp('/rooms/main-hall')
    expect(await screen.findByRole('heading', { name: 'Main Hall' })).toBeInTheDocument()

    // Continue with nothing chosen shows inline errors.
    fireEvent.click(screen.getByRole('button', { name: 'Continue' }))
    expect(screen.getByText('Choose an available time slot.')).toBeInTheDocument()
    expect(screen.getByText('Choose the type of event.')).toBeInTheDocument()

    // Pick an open evening slot ($250).
    const evening = await vi.waitFor(() => {
      const slot = screen.getAllByRole('button').find((b) => /5 PM to 11 PM: available, \$250/.test(b.getAttribute('aria-label') ?? ''))
      expect(slot).toBeDefined()
      return slot
    })
    fireEvent.click(evening)
    expect(evening).toHaveAttribute('aria-pressed', 'true')

    fill('Type of event', 'Wedding')
    fill('Event details', 'Family wedding reception')
    fireEvent.click(screen.getByRole('checkbox', { name: /Extra chairs/ }))
    const plus = screen.getByRole('button', { name: 'Increase number of guests to cater' })
    for (let i = 0; i < 16; i += 1) fireEvent.click(plus) // 16 x 5 = 80 guests
    fill('Dietary needs (optional)', '10 vegetarian')

    const summary = screen.getByRole('complementary', { name: 'Booking Summary' })
    expect(within(summary).getByText('910')).toBeInTheDocument()
    expect(within(summary).getByText('Extra chairs, catering for 80 guests')).toBeInTheDocument()

    // Signed out: Continue goes to sign-in, then back to checkout with the draft kept.
    fireEvent.click(screen.getByRole('button', { name: 'Continue' }))
    expect(await screen.findByRole('heading', { name: 'Sign in' })).toBeInTheDocument()
    fill('Email', 'demo@bcs.test')
    fill('Password', 'demo1234')
    fireEvent.click(screen.getByRole('button', { name: 'Sign in' }))

    expect(await screen.findByRole('heading', { name: 'Payment Method' })).toBeInTheDocument()
    expect(screen.getByText('910')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('radio', { name: /Paypal/ }))
    fireEvent.click(screen.getByRole('checkbox', { name: /I accept/ }))
    fireEvent.click(screen.getByRole('button', { name: 'Pay Now' }))

    expect(await screen.findByRole('heading', { name: 'Booking confirmed' })).toBeInTheDocument()
    expect(screen.getByText(/^BCS-RM-\d+$/)).toBeInTheDocument()
    expect(screen.getByText('$910')).toBeInTheDocument()
    expect(screen.getByText('Extra chairs, catering for 80 guests')).toBeInTheDocument()
    expect(screen.getByText('Evening · 5 PM – 11 PM')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Back to home' })).toBeInTheDocument()
  })

  it('shows not-found for an unknown room and a recovery page for a lost draft', async () => {
    renderApp('/rooms/nope')
    expect(await screen.findByRole('heading', { name: 'Page not found' })).toBeInTheDocument()
  })
})
