import { useState } from 'react'
import { fireEvent, render, screen, within } from '@testing-library/react'
import { beforeEach } from 'vitest'
import WeekCalendar from './WeekCalendar.jsx'
import { compactRange } from '../../services/dates.js'
import { resetDemo, setClock, setLatency } from '../../services/db.js'
import { getWeek } from '../../services/slots.js'

beforeEach(() => {
  setClock(() => new Date(2026, 10, 8, 7, 0)) // Sun 8 Nov 2026, the Figma week
  setLatency(0)
  resetDemo()
})

function Harness({ week, mode = 'single', onWeekChange = () => {} }) {
  const [selected, setSelected] = useState([])
  return (
    <>
      <WeekCalendar week={week} mode={mode} selected={selected} onSelectionChange={setSelected} onWeekChange={onWeekChange} />
      <output data-testid="selected">{selected.join(',')}</output>
    </>
  )
}

const slotButtons = () => screen.getAllByRole('button').filter((b) => b.getAttribute('aria-label')?.includes(' to '))

describe('WeekCalendar (WP6)', () => {
  it('formats ranges like Figma', () => {
    expect(compactRange(9, 12)).toBe('9 AM–12 PM')
    expect(compactRange(13, 16)).toBe('1–4 PM')
    expect(compactRange(8, 10)).toBe('8–10 AM')
    expect(compactRange(18, 19.5)).toBe('6–7:30 PM')
  })

  it('shows 7 days with the week label (REQ-2-1)', async () => {
    const week = await getWeek({ service: 'care', careType: 'elderly' })
    render(<Harness week={week} />)
    expect(screen.getByText('8 – 14 Nov 2026')).toBeInTheDocument()
    expect(screen.getAllByRole('group').filter((g) => /2026/.test(g.getAttribute('aria-label') ?? ''))).toHaveLength(7)
  })

  it('selects one slot at a time in booking mode and locks booked slots (REQ-2-3, REQ-2-4)', async () => {
    const week = await getWeek({ service: 'care', careType: 'elderly' })
    render(<Harness week={week} />)
    const open = slotButtons().filter((b) => !b.disabled)
    const locked = slotButtons().filter((b) => b.disabled)
    expect(locked.length).toBeGreaterThan(0)
    expect(locked.every((b) => /booked/.test(b.getAttribute('aria-label')))).toBe(true)

    fireEvent.click(open[0])
    expect(open[0]).toHaveAttribute('aria-pressed', 'true')
    fireEvent.click(open[1])
    expect(open[0]).toHaveAttribute('aria-pressed', 'false')
    expect(screen.getByTestId('selected').textContent.split(',')).toHaveLength(1)
  })

  it('allows several slots in volunteer mode', async () => {
    const week = await getWeek({ service: 'rides', viewer: 'volunteer' })
    render(<Harness week={week} mode="multi" />)
    const open = slotButtons().filter((b) => !b.disabled)
    fireEvent.click(open[0])
    fireEvent.click(open[1])
    fireEvent.click(open[2])
    expect(screen.getByTestId('selected').textContent.split(',')).toHaveLength(3)
    expect(within(open[1]).getByText(/✓/)).toBeInTheDocument()
  })

  it('shows "No service" on Sundays for rides and moves between weeks (REQ-2-2)', async () => {
    const onWeekChange = vi.fn()
    const week = await getWeek({ service: 'rides' })
    render(<Harness week={week} onWeekChange={onWeekChange} />)
    expect(screen.getByText('No service')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Previous week' })).toBeDisabled()
    fireEvent.click(screen.getByRole('button', { name: 'Next week' }))
    expect(onWeekChange).toHaveBeenCalledWith(1)
  })

  it('shows loading and empty states', async () => {
    const { rerender } = render(<WeekCalendar week={null} loading selected={[]} onSelectionChange={() => {}} onWeekChange={() => {}} />)
    expect(screen.getByRole('status')).toHaveTextContent('Loading times…')

    const week = await getWeek({ service: 'care' })
    const empty = { ...week, days: week.days.map((d) => ({ ...d, slots: d.slots.map((s) => ({ ...s, status: 'booked' })) })) }
    rerender(<WeekCalendar week={empty} selected={[]} onSelectionChange={() => {}} onWeekChange={() => {}} />)
    expect(screen.getByRole('status')).toHaveTextContent('No open times this week')
  })
})
