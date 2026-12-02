import { fireEvent, screen, within } from '@testing-library/react'
import { renderApp } from '../../test/renderApp.jsx'

const SERVICES = [
  ['Rooms & Events', '/rooms'],
  ['Classes', '/classes'],
  ['Transportation', '/transport'],
  ['Home Care', '/home-care'],
  ['Donations', '/donate'],
]

describe('App shell (WP1)', () => {
  it.each(['/', '/classes', '/does-not-exist'])('shows nav bar and footer on %s (REQ-1-2, REQ-1-4)', (path) => {
    renderApp(path)
    const nav = screen.getByRole('navigation', { name: 'Services' })
    for (const [label, href] of SERVICES) {
      expect(within(nav).getByRole('link', { name: label })).toHaveAttribute('href', href)
    }
    expect(screen.getByRole('link', { name: 'Best Community Service' })).toHaveAttribute('href', '/')
    expect(screen.getByRole('link', { name: 'Sign in' })).toHaveAttribute('href', '/sign-in')
    expect(screen.getByRole('contentinfo')).toHaveTextContent('© 2026 Best Community Service.')
  })

  it('marks the current service as active', () => {
    renderApp('/classes')
    const nav = screen.getByRole('navigation', { name: 'Services' })
    expect(within(nav).getByRole('link', { name: 'Classes' })).toHaveAttribute('aria-current', 'page')
  })

  it('shows a not-found page for unknown routes', () => {
    renderApp('/nope')
    expect(screen.getByRole('heading', { name: 'Page not found' })).toBeInTheDocument()
  })

  it('Back button falls back to home when opened directly (REQ-1-3)', () => {
    renderApp('/nope')
    fireEvent.click(screen.getByRole('button', { name: 'Back' }))
    expect(screen.getByRole('heading', { name: 'Bringing our community together' })).toBeInTheDocument()
  })

  it('labels static controls as unavailable', () => {
    renderApp('/')
    expect(screen.getByRole('button', { name: /dark mode/i })).toHaveAttribute('aria-disabled', 'true')
    expect(screen.getByRole('button', { name: /english/i })).toHaveAttribute('aria-disabled', 'true')
  })
})
