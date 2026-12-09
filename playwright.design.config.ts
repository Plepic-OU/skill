import { defineConfig } from '@playwright/test'

// Runs against `vite preview` of the built web/, never the dev server: the dev
// server injects CSS differently and hides cascade-order bugs. No Firebase emulators.
export default defineConfig({
  testDir: 'design',
  forbidOnly: !!process.env.CI,
  workers: 1,
  timeout: 30_000,
  use: { baseURL: 'http://localhost:4173', channel: 'chromium' },
  webServer: {
    command: 'pnpm exec vite preview --port 4173 --strictPort',
    url: 'http://localhost:4173',
    reuseExistingServer: true,
  },
})
