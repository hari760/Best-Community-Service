import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach } from 'vitest'
import Checkout from './Checkout.jsx'
import ConfirmationCard from './ConfirmationCard.jsx'
import { read, resetDemo, setClock, setLatency } from '../../services/db.js'
import { signIn } from '../../services/auth.js'
import { getWeek } from '../../services/slots.js'
import { createBooking } from '../../services/bookings.js'

let clock
beforeEach(async () => {
  clock = new Date(2026, 10, 8, 7, 0)
  setClock(() => clock)
  setLatency(0)
  resetDemo()
  await signIn({ email: 'demo@bcs.test', password: 'demo1234' })
})

async function openSlot() {
  const week = await getWeek({ service: 'room', roomId: 'main-hall' })
  return week.days.flatMap((d) => d.slots).find((s) => s.status === 'available')
}

function renderCheckout(props) {
  return render(
    <MemoryRouter>
      <Checkout steps={['Room selected', 'Date & add-ons', 'Payment']} amount={910} restartPath="/rooms/main-hall" {...props} />
    </MemoryRouter>,
  )
}

const fillCard = (number = '4242 4242 4242 4242') => {
  fireEvent.change(screen.getByLabelText('Card Number'), { target: { value: number } })
  fireEvent.change(screen.getByLabelText('Name on Card'), { target: { value: 'Jordan Rivera' } })
  fireEvent.change(screen.getByLabelText('Expiry Month'), { target: { value: '7' } })
  fireEvent.change(screen.getByLabelText('Expiry Year'), { target: { value: '2028' } })
  fireEvent.change(screen.getByLabelText('CVV Code'), { target: { value: '123' } })
}

describe('Checkout (WP7)', () => {
  it('holds the slot, needs the terms box, validates the card, then completes the booking', async () => {
    const slot = await openSlot()
    const onSuccess = vi.fn()
    const onPaid = (payment) => createBooking({ userId: 'u-demo', type: 'room', slotId: slot.id, title: 'Main Hall', summary: [], total: 910, paymentId: payment.paymentId })
    renderCheckout({ holdSlotId: slot.id, onPaid, onSuccess })

    expect(await screen.findByRole('timer')).toHaveTextContent('30min0sec')
    expect(screen.getByText('Jordan Rivera')).toBeInTheDocument() // profile card
    const payButton = screen.getByRole('button', { name: 'Pay Now' })
    expect(payButton).toBeDisabled() // SRS 5.5.2

    fireEvent.click(screen.getByRole('checkbox'))
    fireEvent.click(payButton)
    expect(screen.getByLabelText('Card Number')).toHaveAttribute('aria-invalid', 'true')

    fillCard()
    fireEvent.click(payButton)
    await waitFor(() => expect(onSuccess).toHaveBeenCalled())
    expect(onSuccess.mock.calls[0][0].ref).toMatch(/^BCS-RM-/)
    expect(JSON.stringify(read())).not.toContain('4242') // REQ-2-6
  })

  it('shows a payment failed message for a declined card', async () => {
    const slot = await openSlot()
    renderCheckout({ holdSlotId: slot.id, onPaid: vi.fn(), onSuccess: vi.fn() })
    await screen.findByRole('timer')
    fireEvent.click(screen.getByRole('checkbox'))
    fillCard('4000 0000 0000 0000')
    fireEvent.click(screen.getByRole('button', { name: 'Pay Now' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Payment was declined')
  })

  it('shows "Session expired" when the hold runs out (SRS 5.3.3)', async () => {
    const slot = await openSlot()
    renderCheckout({ holdSlotId: slot.id, onPaid: vi.fn(), onSuccess: vi.fn() })
    await screen.findByRole('timer')
    clock = new Date(clock.getTime() + 31 * 60000)
    await act(() => new Promise((r) => setTimeout(r, 1100)))
    expect(screen.getByRole('heading', { name: 'Session expired' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Choose another time' })).toHaveAttribute('href', '/rooms/main-hall')
  })

  it('tells the user when the slot was taken by someone else', async () => {
    const slot = await openSlot()
    await createBookingAs('other-user', slot.id)
    renderCheckout({ holdSlotId: slot.id, onPaid: vi.fn(), onSuccess: vi.fn() })
    expect(await screen.findByRole('heading', { name: 'This time is no longer available' })).toBeInTheDocument()
  })
})

async function createBookingAs(userId, slotId) {
  const { update } = await import('../../services/db.js')
  update((state) => {
    state.slotState[slotId] = { status: 'booked', bookedBy: userId }
  })
}

describe('ConfirmationCard (REQ-2-7)', () => {
  it('shows the reference, details and Back to home', () => {
    render(
      <MemoryRouter>
        <ConfirmationCard title="Booking confirmed" reference="BCS-RM-24817" rows={[{ label: 'Room', value: 'Main Hall' }, { label: 'Total paid', value: '$910', emphasis: true }]} />
      </MemoryRouter>,
    )
    expect(screen.getByRole('heading', { name: 'Booking confirmed' })).toBeInTheDocument()
    expect(screen.getByText('BCS-RM-24817')).toBeInTheDocument()
    expect(screen.getByText('$910')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Back to home' })).toHaveAttribute('href', '/')
    expect(screen.queryByRole('button', { name: 'Back' })).not.toBeInTheDocument()
  })
})
