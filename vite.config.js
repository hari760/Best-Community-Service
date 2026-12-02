import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    setupFiles: './src/test/setup.js',
    globals: true,
    // Full user-journey tests render many pages in jsdom; give them room when run in parallel.
    testTimeout: 30000,
    // Too many parallel jsdom workers can fail to start on laptops; 4 is plenty for this suite.
    maxWorkers: 4,
  },
})
