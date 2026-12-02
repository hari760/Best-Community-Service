import { screen, within } from '@testing-library/react'
import { renderApp } from '../test/renderApp.jsx'

describe('Home page (WP2, REQ-1-1)', () => {
  it('shows the intro and About Us text', () => {
    renderApp('/')
    expect(screen.getByRole('heading', { level: 1, name: 'Bringing our community together' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'About Us' })).toBeInTheDocument()
  })

  it('links each of the five service cards to its landing page', () => {
    renderApp('/')
    const section = screen.getByRole('region', { name: 'Our services' })
    const links = within(section).getAllByRole('link')
    expect(links.map((a) => a.getAttribute('href'))).toEqual([
      '/rooms',
      '/classes',
      '/transport',
      '/home-care',
      '/donate',
    ])
  })

  it('hero Donate button goes to donations', () => {
    renderApp('/')
    expect(screen.getByRole('link', { name: 'Donate' })).toHaveAttribute('href', '/donate')
  })
})
