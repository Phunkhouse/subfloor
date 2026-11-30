import { globSync } from 'node:fs'
import { expect, test } from '@playwright/test'

// Astro drops the whitespace at a line break, like JSX (`compressHTML: 'jsx'`, its default), so a
// space before inline code on a new line needs `{' '}`. Without it: "from`@subfloor/react`" (SUB-20).

const pages = globSync('**/*.astro', { cwd: 'src/pages' }).map(
  (file) => `/${file.replace(/index\.astro$/, '').replace(/\.astro$/, '/')}`,
)

test('the pages are found', () => {
  expect(pages).toContain('/')
  expect(pages).toContain('/form-fields/')
})

for (const path of pages) {
  test(`${path}: no space is missing around inline elements`, async ({
    page,
  }, info) => {
    test.skip(info.project.name !== 'chromium', 'the same HTML everywhere')
    await page.goto(path)
    await expect(page.locator('main')).toHaveCount(1)
    const missing = await page.evaluate(() => {
      const inline = 'code, a, strong, em, kbd, b, i, abbr'
      const found: string[] = []
      for (const el of document.querySelectorAll(inline)) {
        // Code samples keep their own whitespace; the header's links and a Segmented row are
        // spaced by their layout.
        if (
          !el.closest('main') ||
          el.closest('pre, .sf-segmented__row, .sf-button')
        )
          continue
        const before = el.previousSibling
        const after = el.nextSibling
        const start = before?.textContent?.slice(-25) ?? ''
        const end = after?.textContent?.slice(0, 25) ?? ''
        const text = el.textContent ?? ''
        // Opening brackets and quotes may touch what follows them.
        const touchesBefore =
          (before instanceof Text && /[\p{L}\p{N},:;.!?)]$/u.test(start)) ||
          (before instanceof Element && before.matches(inline))
        // Closing brackets and punctuation may touch what comes before them.
        const touchesAfter =
          after instanceof Text && /^[\p{L}\p{N}(]/u.test(end)
        if (touchesBefore || touchesAfter) found.push(start + text + end)
      }
      return found
    })
    expect(missing).toEqual([])
  })
}
