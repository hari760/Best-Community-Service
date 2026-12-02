import { fireEvent, screen, waitFor } from '@testing-library/react'
import { beforeEach } from 'vitest'
import { renderApp } from '../../test/renderApp.jsx'
import { resetDemo, setClock, setLatency } from '../../services/db.js'
import { signIn } from '../../services/auth.js'

beforeEach(async () => {
  setClock(() => new Date(2026, 10, 8, 7, 0)) // Sun 8 Nov 2026 (Figma week)
  setLatency(0)
  resetDemo()
})

const fill = (label, value) => fireEvent.change(screen.getByLabelText(label), { target: { value } })
const slotButton = (re) => screen.getAllByRole('button').find((b) => re.test(b.getAttribute('aria-label') ?? ''))

describe('Classes (WP9, WP10)', () => {
  it('shows the Classes chooser (Figma Classes-Home)', () => {
    renderApp('/classes')
    expect(screen.getByRole('link', { name: /Apply to teach/ })).toHaveAttribute('href', '/classes/teach')
    expect(screen.getByRole('link', { name: /Browse classes/ })).toHaveAttribute('href', '/classes/calendar')
  })

  it('registers for Watercolor Basics and pays $10 (journey 2, REQ-4-1, REQ-4-2)', async () => {
    await signIn({ email: 'demo@bcs.test', password: 'demo1234' })
    renderApp('/classes/calendar')
    const watercolor = await waitFor(() => {
      const b = slotButton(/Watercolor Basics: open/)
      expect(b).toBeDefined()
      return b
    })
    // Full classes are locked.
    expect(slotButton(/Spanish 201: full/)).toBeDisabled()

    fireEvent.click(watercolor)
    fireEvent.click(screen.getByRole('button', { name: 'Continue' }))
    expect(await screen.findByRole('heading', { name: 'Watercolor Basics' })).toBeInTheDocument()
    expect(screen.getByText('Taught by Maria L.')).toBeInTheDocument()
    expect(screen.getByText('Tuesday, 10 Nov 2026')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('link', { name: 'REGISTER' }))
    expect(await screen.findByRole('heading', { name: 'Payment Method' })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('radio', { name: /Google Pay/ }))
    fireEvent.click(screen.getByRole('checkbox', { name: /I accept/ }))
    fireEvent.click(screen.getByRole('button', { name: 'Pay Now' }))

    expect(await screen.findByRole('heading', { name: 'Registration confirmed' })).toBeInTheDocument()
    expect(screen.getByText(/^BCS-CL-\d+$/)).toBeInTheDocument()
    expect(screen.getByText('Fee paid')).toBeInTheDocument()
    expect(screen.getByText('$10')).toBeInTheDocument()
  })

  it('a volunteer teacher adds a class that then appears on the calendar (journey 3, REQ-4-3, REQ-4-4)', async () => {
    await signIn({ email: 'demo@bcs.test', password: 'demo1234' })
    const { unmount } = renderApp('/classes/teach')
    expect(screen.getByLabelText('Full name')).toHaveValue('Jordan Rivera') // prefilled

    fireEvent.click(screen.getByRole('button', { name: 'Next' }))
    expect(screen.getByText('Give your class a title.')).toBeInTheDocument()

    fill('Phone', '(555) 010-2030')
    fill('Class title', 'Intro to Sketching')
    fill('Category', 'arts')
    fill('Description', 'Pencil sketching basics.')
    fill('Teaching or related experience', 'Two years at a youth art club.')
    fireEvent.click(screen.getByRole('button', { name: 'Next' }))

    expect(await screen.findByRole('heading', { name: 'When can you teach?' })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Submit' }))
    expect(screen.getByText('Pick at least one time you can cover.')).toBeInTheDocument()

    const open = await waitFor(() => {
      const list = screen.getAllByRole('button').filter((b) => /: open$/.test(b.getAttribute('aria-label') ?? ''))
      expect(list.length).toBeGreaterThan(1)
      return list
    })
    fireEvent.click(open[0])
    fireEvent.click(open[1])
    expect(screen.getByText('2 times selected')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Submit' }))

    expect(await screen.findByRole('heading', { name: 'Application submitted' })).toBeInTheDocument()
    expect(screen.getByText(/^BCS-VT-\d+$/)).toBeInTheDocument()
    expect(screen.getByText('Slot 2')).toBeInTheDocument()
    unmount()

    renderApp('/classes/calendar')
    await waitFor(() => expect(screen.getAllByText('Intro to Sketching').length).toBeGreaterThan(0))
  })
})
