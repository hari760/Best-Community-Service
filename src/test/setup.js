import '@testing-library/jest-dom/vitest'
import { cleanup, configure } from '@testing-library/react'
import { afterEach } from 'vitest'

// findBy*/waitFor default to 1s, which is too tight for journey tests under parallel load.
configure({ asyncUtilTimeout: 8000 })

// jsdom doesn't implement scrolling; the layout scrolls to the top on page changes.
window.scrollTo = () => {}

afterEach(() => {
  cleanup()
  localStorage.clear()
})
