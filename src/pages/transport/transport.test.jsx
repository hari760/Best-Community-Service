import { fireEvent, screen, within, waitFor } from '@testing-library/react'
import { beforeEach } from 'vitest'
import { renderApp } from '../../test/renderApp.jsx'
import { resetDemo, setClock, setLatency } from '../../services/db.js'
import { signIn } from '../../services/auth.js'
import { getWeek } from '../../services/slots.js'
import { formatHour, longDate } from '../../services/dates.js'

beforeEach(() => {
  setClock(() => new Date(2026, 10, 8, 7, 0)) // Sun 8 Nov 2026 (Figma week)
  setLatency(0)
  resetDemo()
})

const fill = (label, value) => fireEvent.change(screen.getByLabelText(label), { target: { value } })
const openSlots = () => screen.getAllByRole('button').filter((b) => /: available/.test(b.getAttribute('aria-label') ?? '') && !b.disabled)

describe('Transportation (WP11, WP12)', () => {
  it('links the transport pages together and keeps the shuttle booking-free (journey 5, REQ-5-1)', () => {
    const { unmount } = renderApp('/transport')
    expect(screen.getByRole('link', { name: /Apply to drive/ })).toHaveAttribute('href', '/transport/drive')
    expect(screen.getByRole('link', { name: /Explore services/ })).toHaveAttribute('href', '/transport/services')
    unmount()
    renderApp('/transport/shuttle')
    expect(screen.getByRole('heading', { name: 'Community shuttle' })).toBeInTheDocument()
    expect(screen.getByRole('img', { name: /orange weekday shuttle route/ })).toBeInTheDocument()
    expect(screen.getByRole('row', { name: /Memorial Union \+8 min/ })).toBeInTheDocument()
    expect(screen.getByText('Pay on board · no booking.')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /pay/i })).not.toBeInTheDocument()
  })

  it('books a round trip for $10, and one-way costs $5 with no return time (journey 4, REQ-5-2..5-4)', async () => {
    await signIn({ email: 'demo@bcs.test', password: 'demo1234' })
    renderApp('/transport/ride')
    expect(await screen.findByText('No service')).toBeInTheDocument() // Sundays

    fireEvent.click(screen.getByRole('button', { name: 'Continue' }))
    expect(screen.getByText('Choose a pickup time on the calendar.')).toBeInTheDocument()

    const slot = await waitFor(() => {
      const list = openSlots()
      expect(list.length).toBeGreaterThan(0)
      return list[0]
    })
    fireEvent.click(slot)
    const summary = screen.getByRole('complementary', { name: 'Ride Summary' })
    expect(within(summary).getByText('10')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('radio', { name: 'One-way' }))
    expect(screen.queryByLabelText('Return pickup time')).not.toBeInTheDocument()
    expect(within(summary).getByText('5')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('radio', { name: 'Round trip' }))

    fill('Pickup address', '42 Elm Street, Apt 3B')
    fill('Drop-off address', 'General Hospital · 900 Main St')
    const pickupSelect = screen.getByLabelText('Pickup time')
    fill('Pickup time', pickupSelect.options[2].value)
    const returnSelect = screen.getByLabelText('Return pickup time')
    fill('Return pickup time', returnSelect.options[1].value)
    fireEvent.click(screen.getByRole('button', { name: 'Continue' }))

    expect(await screen.findByRole('heading', { name: 'Payment Method' })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('radio', { name: /Wallet/ }))
    fireEvent.click(screen.getByRole('checkbox', { name: /I accept/ }))
    fireEvent.click(screen.getByRole('button', { name: 'Pay Now' }))

    expect(await screen.findByRole('heading', { name: 'Ride booked' })).toBeInTheDocument()
    expect(screen.getByText(/^BCS-RD-\d+$/)).toBeInTheDocument()
    expect(screen.getByText('$10')).toBeInTheDocument()
    expect(screen.getByText('General Hospital · 900 Main St')).toBeInTheDocument()
  })

  it('a volunteer driver covers a window, which then opens for riders (journey 6, REQ-5-5, REQ-5-6)', async () => {
    await signIn({ email: 'demo@bcs.test', password: 'demo1234' })
    renderApp('/transport/drive')
    const slot = await waitFor(() => {
      const list = openSlots()
      expect(list.length).toBeGreaterThan(0)
      return list[0]
    })
    const label = slot.getAttribute('aria-label').split(':')[0]
    fireEvent.click(slot)
    fireEvent.click(screen.getByRole('button', { name: 'Continue' }))

    expect(await screen.findByRole('heading', { name: 'Your driver details' })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Submit' }))
    expect(screen.getByText('Enter your licence number.')).toBeInTheDocument()

    fill('Phone', '(555) 309-4417')
    fill('License number', 'D1234 5678 4821')
    fill('State', 'Iowa')
    fill('Expiry date', '08 / 2020')
    fill('Years driving', '10+ years')
    fill('Make & model', 'Toyota Corolla')
    fill('Year', '2019')
    fill('Plate number', '8ABC123')
    fill('Passenger seats', '4')
    fireEvent.click(screen.getByRole('button', { name: 'Submit' }))
    expect(screen.getByText('This licence has expired.')).toBeInTheDocument()
    fill('Expiry date', '08 / 2029')
    fireEvent.click(screen.getByRole('button', { name: 'Submit' }))

    expect(await screen.findByRole('heading', { name: 'Application submitted' })).toBeInTheDocument()
    expect(screen.getByText(/^BCS-DR-\d+$/)).toBeInTheDocument()
    expect(screen.getByText('Iowa · ••••4821')).toBeInTheDocument()
    expect(screen.queryByText(/D1234/)).not.toBeInTheDocument()

    // The newly covered window is now bookable by riders.
    const riderWeek = await getWeek({ service: 'rides', userId: 'someone' })
    const covered = riderWeek.days
      .flatMap((d) => d.slots)
      .find((s) => label === `${longDate(s.date)}, ${formatHour(s.start)} to ${formatHour(s.end)}`)
    expect(covered?.status).toBe('available')
  })
})
