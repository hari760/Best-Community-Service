import { fireEvent, screen, waitFor } from '@testing-library/react'
import { beforeEach } from 'vitest'
import { renderApp } from '../../test/renderApp.jsx'
import { resetDemo, setClock, setLatency } from '../../services/db.js'
import { signIn } from '../../services/auth.js'
import { getWeek } from '../../services/slots.js'
import { listNotifications } from '../../services/notify.js'
import { formatHour, longDate } from '../../services/dates.js'

beforeEach(() => {
  setClock(() => new Date(2026, 10, 8, 7, 0)) // Sun 8 Nov 2026 (Figma week)
  setLatency(0)
  resetDemo()
})

const fill = (label, value) => fireEvent.change(screen.getByLabelText(label), { target: { value } })
const openSlots = () => screen.getAllByRole('button').filter((b) => /: available/.test(b.getAttribute('aria-label') ?? '') && !b.disabled)
const waitForOpen = () =>
  waitFor(() => {
    const list = openSlots()
    expect(list.length).toBeGreaterThan(0)
    return list
  })

describe('Home Care (WP13, WP14)', () => {
  it('shows the Home Care chooser (Figma HomeCare-Home)', () => {
    renderApp('/home-care')
    expect(screen.getByRole('link', { name: /Apply to volunteer/ })).toHaveAttribute('href', '/home-care/provide')
    expect(screen.getByRole('link', { name: /Book a visit/ })).toHaveAttribute('href', '/home-care/book')
  })

  it('books an elderly care visit for $15 (journey 7, REQ-6-1..6-3, REQ-6-5)', async () => {
    await signIn({ email: 'demo@bcs.test', password: 'demo1234' })
    renderApp('/home-care/book')
    expect(screen.getByText(/Every visit is \$15/)).toBeInTheDocument()

    const elderly = (await waitForOpen()).map((b) => b.getAttribute('aria-label'))
    fireEvent.click(screen.getByRole('radio', { name: 'Disability support' }))
    await waitFor(() => expect(openSlots().map((b) => b.getAttribute('aria-label'))).not.toEqual(elderly))
    fireEvent.click(screen.getByRole('radio', { name: 'Elderly care' }))

    fireEvent.click(screen.getByRole('button', { name: 'Continue' }))
    expect(screen.getByText('Choose an available visit on the calendar.')).toBeInTheDocument()

    const slot = (await waitForOpen())[0]
    fireEvent.click(slot)
    fireEvent.click(screen.getByRole('button', { name: 'Continue' }))

    expect(await screen.findByRole('heading', { name: 'About the person receiving care' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/visit.*Elderly care/)
    fireEvent.click(screen.getByRole('button', { name: 'Continue' }))
    expect(screen.getByText('Enter the full name of the person receiving care.')).toBeInTheDocument()

    fill('Full name', 'Dorothy Evans')
    fill('Age', '150')
    fill('Home address', '42 Elm Street, Apt 3B')
    fill('Phone', '(555) 742-1180')
    fill('Care needs & notes (optional)', 'Hard of hearing; allergic to peanuts')
    fireEvent.click(screen.getByRole('button', { name: 'Continue' }))
    expect(screen.getByText('Enter an age between 1 and 119.')).toBeInTheDocument()
    fill('Age', '82')
    fireEvent.click(screen.getByRole('button', { name: 'Continue' }))

    expect(await screen.findByRole('heading', { name: 'Payment Method' })).toBeInTheDocument()
    expect(screen.getByText('15')).toBeInTheDocument() // checkout amount
    fireEvent.click(screen.getByRole('radio', { name: /Gift Card/ }))
    fireEvent.click(screen.getByRole('checkbox', { name: /I accept/ }))
    fireEvent.click(screen.getByRole('button', { name: 'Pay Now' }))
    expect(screen.getByText('Enter the 8+ character code on your gift card.')).toBeInTheDocument()
    fill('Gift Card Code', 'GIFT-2026-DEMO')
    fireEvent.click(screen.getByRole('button', { name: 'Pay Now' }))

    expect(await screen.findByRole('heading', { name: 'Visit booked' })).toBeInTheDocument()
    expect(screen.getByText(/^BCS-HC-\d+$/)).toBeInTheDocument()
    expect(screen.getByText('$15')).toBeInTheDocument()
    expect(screen.getByText('Elderly care')).toBeInTheDocument()
    expect(screen.getByText('Hard of hearing; allergic to peanuts')).toBeInTheDocument()
  })

  it('a caregiver covers a disability visit; booking it alerts the caregiver (journey 8, REQ-6-4, 6.3.2)', async () => {
    await signIn({ email: 'demo@bcs.test', password: 'demo1234' })
    renderApp('/home-care/provide')
    fireEvent.click(screen.getByRole('radio', { name: 'Disability support' }))
    const slot = (await waitForOpen())[0]
    const label = slot.getAttribute('aria-label').split(':')[0]
    fireEvent.click(slot)
    fireEvent.click(screen.getByRole('button', { name: 'Continue' }))

    expect(await screen.findByRole('heading', { name: 'Your qualifications' })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Submit' }))
    expect(screen.getByText('List your certifications, or write “None”.')).toBeInTheDocument()
    fill('Phone', '(555) 618-2074')
    fill('Certifications', 'CNA, Home Health Aide')
    fill('Years of caregiving experience', '3–5 years')
    fireEvent.click(screen.getByRole('button', { name: 'Submit' }))

    expect(await screen.findByRole('heading', { name: 'Application submitted' })).toBeInTheDocument()
    expect(screen.getByText(/^BCS-CG-\d+$/)).toBeInTheDocument()
    expect(screen.getByText('Disability support')).toBeInTheDocument()
    expect(screen.getByText('CNA, Home Health Aide')).toBeInTheDocument()

    // The visit is now open for families to book.
    const week = await getWeek({ service: 'care', careType: 'disability', userId: 'family' })
    const visit = week.days.flatMap((d) => d.slots).find((s) => label === `${longDate(s.date)}, ${formatHour(s.start)} to ${formatHour(s.end)}`)
    expect(visit.status).toBe('available')

    // Booking it sends the caregiver a (mock) email alert.
    const { holdSlot } = await import('../../services/slots.js')
    const { createBooking } = await import('../../services/bookings.js')
    await holdSlot(visit.id, 'u-demo')
    await createBooking({ userId: 'u-demo', type: 'care', slotId: visit.id, title: 'Disability support visit', summary: [], total: 15 })
    const alerts = await listNotifications('u-demo')
    expect(alerts.some((n) => /home care visit booked/i.test(n.message))).toBe(true)
  })
})
