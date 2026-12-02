import { fireEvent, screen, within, waitFor } from '@testing-library/react'
import { beforeEach } from 'vitest'
import { renderApp } from '../../test/renderApp.jsx'
import { resetDemo, setClock, setLatency } from '../../services/db.js'
import { signIn } from '../../services/auth.js'
import { getClassWeek, getWeek, holdSlot } from '../../services/slots.js'
import { createApplication, createBooking } from '../../services/bookings.js'

beforeEach(async () => {
  setClock(() => new Date(2026, 10, 8, 7, 0))
  setLatency(0)
  resetDemo()
  await signIn({ email: 'demo@bcs.test', password: 'demo1234' })
})

async function seedActivity() {
  const classes = await getClassWeek()
  const watercolor = classes.days.flatMap((d) => d.slots).find((s) => s.title === 'Watercolor Basics')
  await holdSlot(watercolor.id, 'u-demo')
  await createBooking({ userId: 'u-demo', type: 'class', slotId: watercolor.id, title: 'Watercolor Basics', summary: [{ label: 'Class', value: 'Watercolor Basics' }], total: 10 })
  const rides = await getWeek({ service: 'rides', viewer: 'volunteer' })
  const open = rides.days.flatMap((d) => d.slots).find((s) => s.status === 'available')
  await createApplication({ userId: 'u-demo', type: 'drive', slotIds: [open.id], title: 'Volunteer driver', summary: [{ label: 'Shift 1', value: 'Mon' }] })
}

describe('My Bookings, Profile and notifications (WP16)', () => {
  it('shows an empty state with links when there is nothing yet (P-06)', async () => {
    renderApp('/my-bookings')
    expect(await screen.findByText('Nothing here yet')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Browse classes' })).toHaveAttribute('href', '/classes/calendar')
  })

  it('lists bookings and volunteer applications, with filters and detail links (P-06)', async () => {
    await seedActivity()
    renderApp('/my-bookings')
    const list = await screen.findByRole('list')
    await waitFor(() => expect(within(list).getAllByRole('listitem')).toHaveLength(2))
    expect(within(list).getByText('Watercolor Basics', { selector: 'h2' })).toBeInTheDocument()
    expect(within(list).getByText('Volunteer · Driving')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Volunteering' }))
    expect(within(screen.getByRole('list')).getAllByRole('listitem')).toHaveLength(1)
    fireEvent.click(screen.getByRole('button', { name: 'Donations' }))
    expect(screen.getByText('Nothing in this category yet')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Bookings' }))
    fireEvent.click(screen.getByRole('link', { name: /View details for BCS-CL-/ }))
    expect(await screen.findByRole('heading', { name: 'Registration confirmed' })).toBeInTheDocument()
  })

  it('edits the profile and updates the nav greeting (P-04)', async () => {
    renderApp('/profile')
    expect(screen.getByLabelText('Full name')).toHaveValue('Jordan Rivera')
    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'bad-email' } })
    fireEvent.click(screen.getByRole('button', { name: 'Save changes' }))
    expect(screen.getByText('Enter a valid email address.')).toBeInTheDocument()

    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'jordan@example.test' } })
    fireEvent.change(screen.getByLabelText('Full name'), { target: { value: 'Jo Rivera' } })
    fireEvent.click(screen.getByRole('button', { name: 'Save changes' }))
    expect(await screen.findByText('Profile saved.')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Hi, Jo' })).toHaveAttribute('href', '/profile')
  })

  it('bell shows unread alerts, marks them read and closes with Escape (P-07)', async () => {
    await seedActivity()
    renderApp('/')
    const bell = await screen.findByRole('button', { name: /Notifications, 2 unread/ })
    fireEvent.click(bell)
    const panel = screen.getByRole('region', { name: 'Notifications' })
    expect(within(panel).getByText(/Watercolor Basics confirmed/)).toBeInTheDocument()
    expect(within(panel).getByText(/approved/)).toBeInTheDocument()

    fireEvent.click(within(panel).getByRole('button', { name: 'Mark all as read' }))
    expect(await screen.findByRole('button', { name: 'Notifications' })).toHaveAttribute('aria-expanded', 'true')

    fireEvent.keyDown(document, { key: 'Escape' })
    expect(screen.queryByRole('region', { name: 'Notifications' })).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Notifications' })).toHaveFocus()
  })
})
