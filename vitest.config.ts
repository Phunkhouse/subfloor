import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vitest/config'

// Unit tests only where there is real logic (scroll lock, eject, release rules) and React refs. Browser behaviour is proven by
// Playwright against the playground (apps/playground/e2e).
export default defineConfig({
  test: {
    include: ['packages/*/test/**/*.test.{ts,tsx}', 'scripts/**/*.test.ts'],
  },
  resolve: {
    // A React component imports its CSS from the core package's build; tests read the source, so
    // they need no build first.
    alias: [
      {
        find: /^@subfloor\/core\/styles\/(.*)$/,
        replacement: fileURLToPath(
          new URL('./packages/core/src/styles/$1', import.meta.url),
        ),
      },
    ],
  },
})
