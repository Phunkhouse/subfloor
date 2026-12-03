import { expect, test, type Locator, type Page } from '@playwright/test'

// R-100 (SUB-26): a quieter line under a menu item's words. The item's name and typeahead are
// its words only; screen readers hear the line as its description.

async function load(page: Page) {
  await page.goto('/popover/')
  await page.waitForFunction(() =>
    [...document.querySelectorAll('[data-sf-menu]')].every((el) =>
      el.hasAttribute('data-state'),
    ),
  )
}

/** The text of the elements `aria-describedby` points at. */
const description = (item: Locator) =>
  item.evaluate((el) =>
    (el.getAttribute('aria-describedby') ?? '')
      .split(/\s+/)
      .filter(Boolean)
      .map((id) => document.getElementById(id)?.textContent?.trim() ?? '')
      .join(' '),
  )

const focusedLabel = (page: Page) =>
  page.evaluate(
    () =>
      document.activeElement
        ?.querySelector('.sf-menu__label')
        ?.textContent?.trim() ?? '',
  )

test('R-100: the name is the words, the line is the description, and it sits under them', async ({
  page,
}) => {
  await load(page)
  const menu = page.locator('#visibility-menu')
  await page.locator('#visibility-menu-trigger').click()
  await expect(menu).toHaveAttribute('data-state', 'open')

  const team = menu.getByRole('menuitem', { name: 'Team', exact: true })
  await expect(team).toHaveCount(1)
  expect(await description(team)).toBe('Everyone in the project')
  await expect(team.locator('.sf-menu__description')).toHaveAttribute(
    'aria-hidden',
    'true',
  )

  const words = (await team.locator('.sf-menu__label').boundingBox())!
  const line = (await team.locator('.sf-menu__description').boundingBox())!
  expect(line.y).toBeGreaterThanOrEqual(words.y + words.height - 1)
  expect(Math.abs(line.x - words.x)).toBeLessThan(1)
  const size = (part: string) =>
    team
      .locator(part)
      .evaluate((el) => parseFloat(getComputedStyle(el).fontSize))
  expect(await size('.sf-menu__description')).toBeLessThan(
    await size('.sf-menu__label'),
  )
})

test('R-100: typeahead matches the words only, and the value is the words', async ({
  page,
}) => {
  await load(page)
  const trigger = page.locator('#visibility-menu-trigger')
  const menu = page.locator('#visibility-menu')
  await trigger.focus()
  await page.keyboard.press('Enter')
  await expect(menu).toHaveAttribute('data-state', 'open')
  await expect.poll(() => focusedLabel(page)).toBe('Private')

  // "Everyone in the project" is Team's line, not its words: nothing moves.
  await page.keyboard.press('e')
  expect(await focusedLabel(page)).toBe('Private')
  // A fresh search after the typeahead pause.
  await page.waitForTimeout(600)
  await page.keyboard.press('t')
  expect(await focusedLabel(page)).toBe('Team')

  await page.keyboard.press('Enter')
  await expect(menu).toBeHidden()
  await expect(page.locator('#visibility-log')).toHaveText('Team')
})

test('R-100: React items take a description too', async ({ page }) => {
  await load(page)
  const menu = page.locator('#react-menu')
  await page.locator('#react-menu-trigger').click()
  await expect(menu).toHaveAttribute('data-state', 'open')
  const move = menu.getByRole('menuitem', { name: 'Move', exact: true })
  await expect(move).toHaveCount(1)
  expect(await description(move)).toBe('To another project')
  // Items without one keep their plain markup.
  await expect(
    menu.getByRole('menuitem', { name: 'Rename' }).locator('.sf-menu__label'),
  ).toHaveCount(0)
})
