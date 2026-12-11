import { expect, test, type Locator, type Page } from '@playwright/test'

// R-163 (SUB-84): `triggerVariant` draws a Menu's or Popover's button as a kit Button of that
// variant, in Astro and React; without it the button is as before. Found by Kultomat, which copied
// the kit's button classes onto its menu buttons.

async function load(page: Page) {
  await page.goto('/popover/')
  await page.waitForFunction(() =>
    [...document.querySelectorAll('[data-sf-popover], [data-sf-menu]')].every(
      (el) => el.hasAttribute('data-state'),
    ),
  )
  await expect(
    page.getByRole('region', { name: 'React demo' }),
  ).toHaveAttribute('data-hydrated', '')
}

/** What makes a Button look like one: its colours, edge, shape and size. */
const look = (element: Locator) =>
  element.evaluate((el) => {
    const s = getComputedStyle(el)
    return {
      backgroundColor: s.backgroundColor,
      color: s.color,
      borderColor: s.borderTopColor,
      borderStyle: s.borderTopStyle,
      borderWidth: s.borderTopWidth,
      borderRadius: s.borderTopLeftRadius,
      padding: `${s.paddingTop} ${s.paddingInlineStart}`,
      fontWeight: s.fontWeight,
      minHeight: s.minHeight,
      height: Math.round(el.getBoundingClientRect().height),
    }
  })

const ring = (element: Locator) =>
  element.evaluate((el) => {
    const style = getComputedStyle(el)
    return style.outlineStyle !== 'none' && parseFloat(style.outlineWidth) > 0
  })

const caretTurn = (trigger: Locator) =>
  trigger.locator('.sf-caret').evaluate((el) => getComputedStyle(el).rotate)

// Each trigger with a variant, the panel it opens, and a Button of the same variant and words.
const cases = [
  {
    name: 'Astro menu, secondary',
    trigger: '#variant-menu-trigger',
    panel: '#variant-menu',
    reference: '#variant-reference-secondary',
    words: 'Sort',
    variant: 'secondary',
  },
  {
    name: 'Astro popover, primary',
    trigger: '#variant-popover-trigger',
    panel: '#variant-popover',
    reference: '#variant-reference-primary',
    words: 'Filters',
    variant: 'primary',
  },
  {
    name: 'React menu, secondary',
    trigger: '#react-variant-menu-trigger',
    panel: '#react-variant-menu',
    reference: '#variant-reference-secondary',
    words: 'Sort',
    variant: 'secondary',
  },
  {
    name: 'React popover, primary',
    trigger: '#react-variant-popover-trigger',
    panel: '#react-variant-popover',
    reference: '#variant-reference-primary',
    words: 'Filters',
    variant: 'primary',
  },
]

for (const c of cases) {
  test(`R-163: ${c.name}: the button is a Button of its variant, with its name`, async ({
    page,
  }) => {
    await load(page)
    const trigger = page.locator(c.trigger)
    await expect(trigger).toHaveClass(/(^|\s)sf-button(\s|$)/)
    await expect(trigger).toHaveAttribute('data-variant', c.variant)
    await expect(
      trigger.locator('> .sf-button__label > .sf-caret'),
    ).toHaveCount(1)
    await expect(trigger).toHaveAccessibleName(c.words)
    expect(await look(trigger)).toEqual(await look(page.locator(c.reference)))
  })

  test(`R-163: ${c.name}: it opens and closes as before, and the caret turns`, async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await load(page)
    const trigger = page.locator(c.trigger)
    const panel = page.locator(c.panel)
    expect(await caretTurn(trigger)).toBe('none')
    await trigger.click()
    await expect(panel).toHaveAttribute('data-state', 'open')
    await expect(trigger).toHaveAttribute('aria-expanded', 'true')
    expect(await caretTurn(trigger)).toBe('180deg')
    await page.keyboard.press('Escape')
    await expect(panel).toHaveAttribute('data-state', 'closed')
    await expect(trigger).toBeFocused()
    expect(await caretTurn(trigger)).toBe('none')
  })
}

test('R-163: after a key, a trigger with a variant shows the ring a Button shows', async ({
  page,
}) => {
  await load(page)
  for (const c of cases) {
    // A key marks the input as the keyboard (R-98); then focus each one.
    await page.keyboard.press('Shift')
    const reference = page.locator(c.reference)
    await reference.focus()
    const expected = await ring(reference)
    expect(expected).toBe(true)
    await page.keyboard.press('Shift')
    await page.locator(c.trigger).focus()
    expect(await ring(page.locator(c.trigger)), c.name).toBe(expected)
  }
})

test('R-163: in forced colours, a trigger with a variant looks like its Button, and its caret shows', async ({
  page,
  browserName,
}) => {
  await page.emulateMedia({ forcedColors: 'active' })
  await load(page)
  for (const c of cases) {
    const trigger = page.locator(c.trigger)
    const reference = page.locator(c.reference)
    const [mine, theirs] = [await look(trigger), await look(reference)]
    expect(mine.backgroundColor, c.name).toBe(theirs.backgroundColor)
    expect(mine.color, c.name).toBe(theirs.color)
    expect(mine.borderColor, c.name).toBe(theirs.borderColor)
    // The caret is drawn in the button's own colour, never in its fill (a primary one is filled
    // with the colour a caret has elsewhere).
    const caret = await trigger
      .locator('.sf-caret')
      .evaluate((el) => getComputedStyle(el).backgroundColor)
    expect(caret, c.name).not.toBe(mine.backgroundColor)
    // WebKit matches the media query but does not force the colours, so its system colours differ
    // from the button's own; elsewhere the caret is the button's text colour.
    if (browserName !== 'webkit') expect(caret, c.name).toBe(mine.color)
  }
})

test('R-163: without triggerVariant, the button has no look of the kit', async ({
  page,
}) => {
  await load(page)
  for (const id of ['#filter-popover-trigger', '#react-popover-trigger']) {
    const trigger = page.locator(id)
    await expect(trigger).not.toHaveClass(/(^|\s)sf-button(\s|$)/)
    await expect(trigger).not.toHaveAttribute('data-variant')
    await expect(trigger.locator('.sf-button__label')).toHaveCount(0)
  }
})
