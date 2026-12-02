import { beforeEach, describe, expect, it } from 'vitest'
import { read, resetDemo, setClock, setLatency } from './db.js'
import { currentUser, signIn, signOut, signUp } from './auth.js'
import { addOnsTotal, rideTotal, roomSlotPrice } from './pricing.js'
import { getRoom, searchRooms } from './rooms.js'
import { getClassSession, getClassWeek, getWeek, holdSlot, releaseSlot } from './slots.js'
import { createApplication, createBooking, createDonation, listMyBookings } from './bookings.js'
import { pay } from './payments.js'
import { listNotifications } from './notify.js'
import { ROOMS } from './seed.js'

// Sunday 8 Nov 2026, 7 AM: the week shown in the Figma frames.
let clock = new Date(2026, 10, 8, 7, 0)
const advanceMinutes = (m) => {
  clock = new Date(clock.getTime() + m * 60000)
}

beforeEach(() => {
  clock = new Date(2026, 10, 8, 7, 0)
  setClock(() => clock)
  setLatency(0)
  resetDemo()
})

const demo = () => signIn({ email: 'demo@bcs.test', password: 'demo1234' })
const allSlots = (week) => week.days.flatMap((d) => d.slots)

describe('mock storage (WP3)', () => {
  it('keeps data across reads and Reset demo restores the seed', async () => {
    await demo()
    expect(read().sessionUserId).toBe('u-demo')
    resetDemo()
    expect(read().sessionUserId).toBeNull()
  })
})

describe('auth (P-01..P-03)', () => {
  it('signs up, signs out and signs back in', async () => {
    const user = await signUp({ name: 'Casey Test', email: 'Casey@Example.test', password: 'password1' })
    expect(user).not.toHaveProperty('password')
    expect(currentUser().email).toBe('casey@example.test')
    await signOut()
    expect(currentUser()).toBeNull()
    await signIn({ email: 'casey@example.test', password: 'password1' })
    expect(currentUser().name).toBe('Casey Test')
  })

  it('rejects duplicate emails, short passwords and wrong passwords', async () => {
    await expect(signUp({ name: 'A', email: 'demo@bcs.test', password: 'password1' })).rejects.toMatchObject({ code: 'EMAIL_TAKEN' })
    await expect(signUp({ name: 'A', email: 'a@b.test', password: 'short' })).rejects.toMatchObject({ code: 'INVALID' })
    await expect(signIn({ email: 'demo@bcs.test', password: 'nope' })).rejects.toMatchObject({ code: 'BAD_CREDENTIALS' })
  })
})

describe('pricing (REQ-3-5, REQ-5-4)', () => {
  const mainHall = ROOMS.find((r) => r.id === 'main-hall')
  it('matches the Figma Main Hall example: $250 evening + $660 add-ons = $910', () => {
    expect(['morning', 'afternoon', 'evening'].map((p) => roomSlotPrice(mainHall, p))).toEqual([150, 200, 250])
    const addOns = addOnsTotal({ equipment: { chairs: true }, cateringGuests: 80 })
    expect(addOns).toBe(660)
    expect(roomSlotPrice(mainHall, 'evening') + addOns).toBe(910)
  })
  it('charges $5 per ride leg', () => {
    expect(rideTotal(false)).toBe(5)
    expect(rideTotal(true)).toBe(10)
  })
})

describe('room search (REQ-3-1, REQ-3-2)', () => {
  it('lists 18 rooms over 3 pages, cheapest first', async () => {
    const res = await searchRooms()
    expect(res).toMatchObject({ total: 18, pageCount: 3, page: 1 })
    const prices = res.rooms.map((r) => r.pricePerDay)
    expect(prices).toEqual([...prices].sort((a, b) => a - b))
  })
  it('filters by size, guests and amenities', async () => {
    const res = await searchRooms({ size: 'large', amenities: ['stage'] })
    expect(res.rooms.every((r) => r.guests > 120 && r.amenities.includes('stage'))).toBe(true)
    const big = await searchRooms({ guests: 190 })
    expect(big.rooms.map((r) => r.id).sort()).toEqual(['gym-hall', 'main-hall'])
  })
  it('throws for an unknown room', async () => {
    await expect(getRoom('nope')).rejects.toMatchObject({ code: 'NOT_FOUND' })
  })
})

describe('slots, holds and bookings (REQ-2-x, SRS 5.1.2)', () => {
  it('shows 7 days, and past slots are locked', async () => {
    const week = await getWeek({ service: 'room', roomId: 'main-hall' })
    expect(week.days).toHaveLength(7)
    expect(week.label).toBe('8 – 14 Nov 2026')
    // Sunday 8 AM morning slot starts after 7 AM "now"; move the clock past it.
    advanceMinutes(120)
    const later = await getWeek({ service: 'room', roomId: 'main-hall' })
    expect(later.days[0].slots[0].status).toBe('past')
  })

  it('users only see covered ride slots; a volunteer covering one makes it bookable (REQ-5-2, REQ-5-6)', async () => {
    const volunteerView = await getWeek({ service: 'rides', viewer: 'volunteer' })
    const open = allSlots(volunteerView).find((s) => s.status === 'available')
    let userView = await getWeek({ service: 'rides' })
    expect(allSlots(userView).some((s) => s.id === open.id)).toBe(false)

    const { id } = await demo()
    await createApplication({ userId: id, type: 'drive', slotIds: [open.id], title: 'Driver application', summary: [] })
    userView = await getWeek({ service: 'rides' })
    expect(allSlots(userView).find((s) => s.id === open.id).status).toBe('available')
  })

  it('books a held slot, then shows it as booked to everyone else', async () => {
    const { id } = await demo()
    const week = await getWeek({ service: 'room', roomId: 'main-hall' })
    const slot = allSlots(week).find((s) => s.status === 'available')
    await holdSlot(slot.id, id)
    const booking = await createBooking({ userId: id, type: 'room', slotId: slot.id, title: 'Main Hall', summary: [], total: 910, paymentId: 'PAY-1' })
    expect(booking.ref).toMatch(/^BCS-RM-\d+$/)
    const after = await getWeek({ service: 'room', roomId: 'main-hall', userId: 'someone-else' })
    expect(allSlots(after).find((s) => s.id === slot.id).status).toBe('booked')
    expect((await listMyBookings(id))[0].ref).toBe(booking.ref)
  })

  it('releases the slot when the 30-minute checkout hold expires (SRS 5.3.3)', async () => {
    const { id } = await demo()
    const slot = allSlots(await getWeek({ service: 'room', roomId: 'art-studio' })).find((s) => s.status === 'available')
    await holdSlot(slot.id, id)
    expect(allSlots(await getWeek({ service: 'room', roomId: 'art-studio', userId: 'other' })).find((s) => s.id === slot.id).status).toBe('booked')
    advanceMinutes(31)
    await expect(createBooking({ userId: id, type: 'room', slotId: slot.id, title: 'Art Studio', summary: [], total: 60 })).rejects.toMatchObject({ code: 'SESSION_EXPIRED' })
    expect(allSlots(await getWeek({ service: 'room', roomId: 'art-studio', userId: 'other' })).find((s) => s.id === slot.id).status).toBe('available')
  })

  it('stops a second user holding a slot someone is checking out', async () => {
    const { id } = await demo()
    const slot = allSlots(await getWeek({ service: 'room', roomId: 'chapel-room' })).find((s) => s.status === 'available')
    await holdSlot(slot.id, id)
    await expect(holdSlot(slot.id, 'other-user')).rejects.toMatchObject({ code: 'UNAVAILABLE' })
    await releaseSlot(slot.id, id)
    await expect(holdSlot(slot.id, 'other-user')).resolves.toHaveProperty('expiresAt')
  })

  it('volunteer notification is sent when a covered visit is booked (6.3.2, mock email)', async () => {
    const { id } = await demo()
    const slot = allSlots(await getWeek({ service: 'care', careType: 'elderly' })).find((s) => s.status === 'available')
    await holdSlot(slot.id, id)
    await createBooking({ userId: id, type: 'care', slotId: slot.id, title: 'Home care visit', summary: [], total: 15 })
    const volunteerAlerts = await listNotifications('seed-volunteer')
    expect(volunteerAlerts[0].message).toMatch(/home care visit booked/i)
  })
})

describe('classes (REQ-4-x)', () => {
  it('marks full classes and blocks holding them', async () => {
    const week = await getClassWeek()
    const spanish201 = allSlots(week).find((s) => s.title === 'Spanish 201')
    expect(spanish201.status).toBe('full')
    await expect(holdSlot(spanish201.id, 'u-demo')).rejects.toMatchObject({ code: 'UNAVAILABLE' })
  })

  it('a volunteer teacher adds a new class to the calendar', async () => {
    const { id } = await demo()
    const teachWeek = await getWeek({ service: 'teach', viewer: 'volunteer' })
    const open = allSlots(teachWeek).find((s) => s.status === 'available')
    await createApplication({ userId: id, type: 'teach', slotIds: [open.id], title: 'Intro to Sketching', summary: [], classInfo: { title: 'Intro to Sketching', category: 'arts', instructor: 'Jordan R.', description: 'Pencil basics.' } })
    const classWeek = await getClassWeek()
    const created = allSlots(classWeek).find((s) => s.title === 'Intro to Sketching')
    expect(created).toBeDefined()
    expect((await getClassSession(created.id)).price).toBe(10)
  })
})

describe('payments and donations (REQ-2-5, REQ-2-6, REQ-7-x)', () => {
  const card = { number: '4242 4242 4242 4242', name: 'Jordan Rivera', month: '7', year: '2028', cvv: '123' }

  it('accepts a valid mock card and never stores card data', async () => {
    const result = await pay({ amount: 910, method: 'card', card })
    expect(result.paymentId).toMatch(/^PAY-/)
    expect(localStorage.getItem('bcs-demo-v1') ?? '').not.toContain('4242')
  })

  it('declines cards ending in 0000 and rejects bad card details', async () => {
    await expect(pay({ amount: 10, method: 'card', card: { ...card, number: '4000 0000 0000 0000' } })).rejects.toMatchObject({ code: 'DECLINED' })
    await expect(pay({ amount: 10, method: 'card', card: { ...card, cvv: '1' } })).rejects.toMatchObject({ code: 'INVALID_CARD' })
    await expect(pay({ amount: 10, method: 'paypal' })).resolves.toHaveProperty('paymentId')
  })

  it('does not record anonymous donations, but records registered ones', async () => {
    const anon = await createDonation({ amount: 25, anonymous: true })
    expect(anon.ref).toMatch(/^BCS-DN-/)
    expect(read().bookings).toHaveLength(0)
    await expect(createDonation({ amount: 25, anonymous: false })).rejects.toMatchObject({ code: 'SIGNED_OUT' })
    const { id } = await demo()
    await createDonation({ userId: id, amount: 25, anonymous: false })
    expect(await listMyBookings(id)).toHaveLength(1)
    await expect(createDonation({ userId: id, amount: 0, anonymous: false })).rejects.toMatchObject({ code: 'INVALID' })
  })
})
