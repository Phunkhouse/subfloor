import { expect, test, type Locator, type Page } from '@playwright/test'

// R-99 (SUB-51): a Button's look inside a bigger link, for Santana's cart bar and price rows. No
// role, focus or tab stop of its own; its hover and pressed colours follow the link around it.

async function load(page: Page) {
  await page.goto('/button/')
  await expect(
    page.getByRole('region', { name: 'React demo' }).locator('#react-look'),
  ).toBeVisible()
}

const background = (element: Locator) =>
  element.evaluate((el) => getComputedStyle(el).backgroundColor)

test('R-99: the link stays one control with one name: no role, focus or tab stop inside it', async ({
  page,
  browserName,
}) => {
  await load(page)
  const cart = page.locator('#look-cart')
  // The look's words are part of the link's name.
  await expect(page.getByRole('link', { name: /Go to the cart/ })).toHaveCount(
    1,
  )
  await expect(cart.getByRole('button')).toHaveCount(0)
  // Hidden from assistive technology where the row's own words name it.
  await expect(
    page.getByRole('link', { name: 'Price list, primary', exact: true }),
  ).toHaveCount(1)

  const look = page.locator('#look-cart-button')
  expect(await look.evaluate((el) => el.tagName)).toBe('SPAN')
  expect(await look.getAttribute('tabindex')).toBeNull()
  expect(await look.getAttribute('role')).toBeNull()

  // Tab goes from the row to the next row (the first variant on the page), never to the look. WebKit's Tab skips links, as
  // Safari's does by default; Option+Tab reaches them.
  const tab = browserName === 'webkit' ? 'Alt+Tab' : 'Tab'
  await cart.focus()
  await page.keyboard.press(tab)
  await expect(page.locator('#look-row-secondary')).toBeFocused()
  // And the look never draws a ring of its own.
  await cart.focus()
  expect(await look.evaluate((el) => getComputedStyle(el).outlineStyle)).toBe(
    'none',
  )
})

test('R-99: the words are in the label, with an icon after them; every variant and icon only', async ({
  page,
}) => {
  await load(page)
  const label = page.locator('#look-cart-button > .sf-button__label')
  await expect(label).toHaveText('Go to the cart')
  await expect(label.locator('svg')).toHaveCount(1)

  for (const variant of ['primary', 'secondary', 'quiet', 'danger']) {
    await expect(page.locator(`#look-${variant}`)).toHaveAttribute(
      'data-variant',
      variant,
    )
  }
  // The variants look like Button's: primary is filled, secondary is not.
  expect(await background(page.locator('#look-primary'))).toBe(
    await background(page.locator('#primary')),
  )
  expect(await background(page.locator('#look-secondary'))).toBe(
    await background(page.locator('#secondary')),
  )

  const icon = (await page.locator('#look-icon').boundingBox())!
  expect(Math.round(icon.width)).toBe(Math.round(icon.height))
  expect(icon.height).toBeGreaterThanOrEqual(44)

  // React renders the same markup.
  const react = page.locator('#react-look')
  await expect(react).toHaveAttribute('data-variant', 'danger')
  await expect(react).toHaveAttribute('data-look', '')
  await expect(react.locator('> .sf-button__label')).toHaveText(
    'Edit the price',
  )
})

test('R-99: hover and press on the row, away from the look, change the look', async ({
  page,
}, info) => {
  test.skip(info.project.name.startsWith('mobile'), 'hover needs a mouse')
  await load(page)
  // Stay on this page when the press ends.
  await page
    .locator('#look-row-secondary')
    .evaluate((el) =>
      el.addEventListener('click', (event) => event.preventDefault()),
    )
  const look = page.locator('#look-secondary')
  await page.locator('#look-row-secondary').scrollIntoViewIfNeeded()
  await page.mouse.move(0, 0)
  const resting = await background(look)

  // On the row's words, not on the look.
  const words = (await page
    .locator('#look-row-secondary > span')
    .first()
    .boundingBox())!
  await page.mouse.move(words.x + 5, words.y + words.height / 2)
  await expect.poll(() => background(look)).not.toBe(resting)
  const hovered = await background(look)

  await page.mouse.down()
  await expect.poll(() => background(look)).not.toBe(hovered)
  await page.mouse.up()
})
