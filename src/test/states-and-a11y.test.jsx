import { fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach } from 'vitest'
import { renderApp } from './renderApp.jsx'
import WeekCalendar from '../components/calendar/WeekCalendar.jsx'
import ErrorBoundary from '../components/ErrorBoundary.jsx'
import { resetDemo, setClock, setLatency } from '../services/db.js'
import { signIn } from '../services/auth.js'
import { getWeek } from '../services/slots.js'

beforeEach(() => {
  setClock(() => new Date(2026, 10, 8, 7, 0))
  setLatency(0)
  resetDemo()
})

describe('Empty, error and loading states (WP17, P-10)', () => {
  it('calendar shows a load error with a retry button', async () => {
    const onRetry = vi.fn()
    const week = await getWeek({ service: 'care' })
    render(<WeekCalendar week={week} error={new Error('offline')} onRetry={onRetry} selected={[]} onSelectionChange={() => {}} onWeekChange={() => {}} />)
    expect(screen.getByRole('alert')).toHaveTextContent('Couldn’t load times.')
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }))
    expect(onRetry).toHaveBeenCalled()
  })

  it('a crashing page shows a friendly message instead of a blank screen', () => {
    const Broken = () => {
      throw new Error('boom')
    }
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {})
    render(
      <MemoryRouter>
        <ErrorBoundary resetKey="/x">
          <Broken />
        </ErrorBoundary>
      </MemoryRouter>,
    )
    expect(screen.getByRole('heading', { name: 'Something went wrong' })).toBeInTheDocument()
    spy.mockRestore()
  })

  it('pages opened without their booking details recover gracefully', async () => {
    await signIn({ email: 'demo@bcs.test', password: 'demo1234' })
    const { unmount } = renderApp('/rooms/main-hall/checkout')
    expect(screen.getByRole('heading', { name: 'Your booking details were lost' })).toBeInTheDocument()
    unmount()
    renderApp('/transport/ride/checkout')
    expect(screen.getByRole('heading', { name: 'Your ride details were lost' })).toBeInTheDocument()
  })
})

// Every route a user can reach. Signed in, so the protected pages render too.
const ROUTES = [
  '/',
  '/sign-up',
  '/rooms',
  '/rooms/main-hall',
  '/classes',
  '/classes/calendar',
  '/classes/session/class%3Awatercolor-basics%3A2026-11-10',
  '/classes/teach',
  '/transport',
  '/transport/services',
  '/transport/shuttle',
  '/transport/ride',
  '/transport/drive',
  '/home-care',
  '/home-care/book',
  '/home-care/provide',
  '/donate',
  '/donate/anonymous',
  '/donate/registered',
  '/my-bookings',
  '/profile',
]

describe('Keyboard and screen-reader basics on every page (WP18, REQ-6-6, SRS 5.4.1)', () => {
  it.each(ROUTES)('%s: one h1, and every control has an accessible name', async (path) => {
    await signIn({ email: 'demo@bcs.test', password: 'demo1234' })
    renderApp(path)
    expect(await screen.findAllByRole('heading', { level: 1 })).toHaveLength(1)

    const controls = [
      ...screen.queryAllByRole('button'),
      ...screen.queryAllByRole('link'),
      ...screen.queryAllByRole('textbox'),
      ...screen.queryAllByRole('combobox'),
      ...screen.queryAllByRole('checkbox'),
      ...screen.queryAllByRole('radio'),
      ...screen.queryAllByRole('spinbutton'),
    ]
    for (const el of controls) expect(el).toHaveAccessibleName()
    // Nothing interactive is removed from the tab order by accident.
    for (const el of controls) expect(el.getAttribute('tabindex')).not.toBe('-1')
  })

  it('skip link targets the main content and page changes move focus to it', async () => {
    renderApp('/')
    expect(screen.getByRole('link', { name: 'Skip to content' })).toHaveAttribute('href', '#main')
    const nav = screen.getByRole('navigation', { name: 'Services' })
    fireEvent.click(within(nav).getByRole('link', { name: 'Rooms & Events' }))
    await screen.findByRole('heading', { name: /Rooms/, level: 1 })
    expect(document.getElementById('main')).toHaveFocus()
  })
})
