import { defineConfig, devices } from '@playwright/test'

// One browser is enough: this checks what Next.js bundles and how React hydrates there, not browser
// behaviour (the playground covers that on five projects).
export default defineConfig({
  testDir: 'e2e',
  forbidOnly: !!process.env.CI,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  // `next dev` compiles a page when it is first opened, so its tests get more time.
  expect: { timeout: 10_000 },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'], baseURL: 'http://localhost:4323' },
    },
    // React Strict Mode, on only in development: it sets every component up twice (SUB-21).
    {
      name: 'strict-mode',
      testMatch: [
        'early-open.spec.ts',
        'button.spec.ts',
        'theme-menu.spec.ts',
        'dialog-busy.spec.ts',
        'return-focus.spec.ts',
        'beside.spec.ts',
        'removed.spec.ts',
        'mobile-nav.spec.ts',
        'select-pictures.spec.ts',
        'calendar-mode.spec.ts',
      ],
      use: { ...devices['Desktop Chrome'], baseURL: 'http://localhost:4324' },
    },
  ],
  webServer: [
    {
      command: 'pnpm start',
      url: 'http://localhost:4323',
      reuseExistingServer: !process.env.CI,
    },
    {
      command: 'pnpm exec next dev --port 4324',
      url: 'http://localhost:4324/early',
      timeout: 120_000,
      reuseExistingServer: !process.env.CI,
    },
  ],
})
