import { defineConfig } from '@playwright/test'

const baseURL = process.env.HOMEOSTASIS_TEST_URL ?? 'http://127.0.0.1:4173'

export default defineConfig({
  testDir: './tests/e2e',
  use: { baseURL, viewport: { width: 1366, height: 768 }, trace: 'retain-on-failure' },
  webServer: process.env.HOMEOSTASIS_TEST_URL ? undefined : {
    command: 'npm run preview -- --host 127.0.0.1 --port 4173 --strictPort',
    url: baseURL,
    reuseExistingServer: !process.env.CI,
  },
})
