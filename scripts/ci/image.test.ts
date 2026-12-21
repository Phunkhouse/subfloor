import { readFileSync } from 'node:fs'
import { expect, it } from 'vitest'

const read = (path: string) =>
  readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8')

// The browsers come with the image. With another version of Playwright they may be missing, and
// every browser test then fails. Dependabot updates the packages but not the image.
it('CI runs the browsers in the image of the Playwright that the apps install', () => {
  const images = [
    ...read('.github/workflows/e2e.yml').matchAll(
      /mcr\.microsoft\.com\/playwright:v([\d.]+)-/g,
    ),
  ].map((match) => match[1])
  const installed = ['playground', 'next-fixture'].map(
    (app) =>
      JSON.parse(read(`apps/${app}/package.json`)).devDependencies[
        '@playwright/test'
      ],
  )
  expect(images.length).toBeGreaterThan(0)
  expect(
    new Set([...images, ...installed]).size,
    `${images} ${installed}`,
  ).toBe(1)
})
