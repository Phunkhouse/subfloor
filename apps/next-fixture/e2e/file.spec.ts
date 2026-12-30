import { expect, test } from '@playwright/test'

// The file field (R-225) in a Next.js server component: what the CSS build makes of its `:has()`
// and sibling rules. The playground covers the browsers.
test('a file field shows the kit’s words and the chosen name (R-225)', async ({
  page,
}) => {
  const errors: string[] = []
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text())
  })
  await page.goto('/file')
  const shown = page.locator('.sf-file__shown')
  await expect(shown).toBeVisible()
  await expect(page.locator('#file')).toHaveCSS('opacity', '0')
  await expect(shown.getByText('Choose a file', { exact: true })).toBeVisible()
  const [input, box] = await Promise.all(
    [page.locator('#file'), shown].map(async (part) => part.boundingBox()),
  )
  expect(input).toEqual(box)

  // The button's icon (R-228).
  await expect(shown.locator('.sf-file__icon')).toHaveCSS('margin-right', '8px')
  await expect(shown.locator('.sf-file__icon')).toHaveCSS(
    'vertical-align',
    'middle',
  )

  await page.locator('#file').setInputFiles({
    name: 'report.pdf',
    mimeType: 'application/pdf',
    buffer: Buffer.from('contents'),
  })
  await expect(page.locator('.sf-file__name')).toHaveText('report.pdf')
  await expect(
    shown.getByText('Change the file', { exact: true }),
  ).toBeVisible()
  await expect(shown.getByText('Choose a file', { exact: true })).toBeHidden()
  await expect(shown.getByText('No file chosen')).toBeHidden()
  expect(errors).toEqual([])
})
