import { expect, test, type Locator, type Page } from '@playwright/test'

// Checkbox, radio and switch: requirements R-53 to R-58 and R-224 in docs/SPEC.md (no-JS in no-js.spec.ts).

async function load(page: Page) {
  await page.goto('/choices/')
  await expect(page.locator('astro-island[ssr]')).toHaveCount(0)
  // The core's script has run too.
  await expect.poll(() => isMixed(page.locator('#mixed'))).toBe(true)
}

const isMixed = (checkbox: Locator) =>
  checkbox.evaluate((el: HTMLInputElement) => el.indeterminate)

const style = (locator: Locator, property: string, pseudo?: string) =>
  locator.evaluate(
    (el, [name, part]) => getComputedStyle(el, part).getPropertyValue(name!),
    [property, pseudo] as const,
  )

const row = (page: Page, id: string) => page.locator(`.sf-choice:has(> #${id})`)

const settled = (control: Locator) =>
  control.evaluate(async (el) => {
    await Promise.allSettled(
      el.getAnimations({ subtree: true }).map((a) => a.finished),
    )
  })

test('R-53: native inputs, with roles, names and descriptions apart', async ({
  page,
}) => {
  await load(page)
  const terms = page.getByRole('checkbox', {
    name: 'I agree to the terms',
    exact: true,
  })
  await expect(terms.first()).toHaveAttribute('id', 'terms')
  await expect(terms.first()).toHaveAccessibleDescription(
    'Read the terms first.',
  )
  const alerts = page.locator('#alerts')
  await expect(alerts).toHaveRole('switch')
  await expect(page.locator('#react-alerts')).toHaveRole('switch')
  await expect(alerts).toHaveAccessibleName('Alerts')
  await expect(alerts).toHaveAccessibleDescription('At most one e-mail a day.')
  for (const id of ['terms', 'alerts', 'react-alerts'])
    await expect(page.locator(`#${id}`)).toHaveAttribute('type', 'checkbox')
  await expect(page.locator('#react-alerts')).toHaveAccessibleName('Alerts')
  await expect(page.locator('#react-alerts')).toHaveAccessibleDescription(
    'One e-mail a day. See an example',
  )

  const invalid = page.locator('#invalid')
  await expect(invalid).toHaveAccessibleName('With an error')
  await expect(invalid).toHaveAccessibleDescription(
    /^Needed to go on\. (! ?)?Tick this first\.$/,
  )
  await expect(invalid).toHaveAttribute('aria-invalid', 'true')
  await expect(page.locator('#invalid-error')).toHaveRole('alert')
  await expect(page.locator('#off')).not.toHaveAttribute('aria-describedby')

  const lone = page.locator('#lone')
  await expect(lone).toHaveAccessibleName('All of the account')
})

test('R-53: groups have their own name, description and error', async ({
  page,
}) => {
  await load(page)
  const plan = page.locator('#plan')
  await expect(plan).toHaveRole('radiogroup')
  await expect(plan).toHaveAccessibleName('Plan')
  await expect(plan).toHaveAccessibleDescription('You can change it later.')
  await expect(plan).toHaveAttribute('aria-required', 'true')
  await expect(plan).not.toHaveAttribute('aria-invalid')
  await expect(plan.locator('#plan-1')).toHaveAccessibleName('Pro')
  await expect(plan.locator('#plan-1')).toHaveAccessibleDescription(
    'With support.',
  )
  const days = page.locator('#days')
  await expect(days).toHaveRole('group')
  await expect(days).toHaveAccessibleName('Days')
  await expect(days).toHaveAccessibleDescription('When we may call you.')

  await expect(page.locator('#none')).toHaveAttribute('aria-invalid', 'true')
  await expect(page.locator('#none')).toHaveAccessibleDescription(
    /Choose one\.$/,
  )
  // A plain group has no `aria-invalid` in ARIA: the error describes it.
  const colours = page.locator('#group-error')
  await expect(colours).not.toHaveAttribute('aria-invalid')
  await expect(colours).toHaveAccessibleDescription(/Choose at least one\.$/)
})

test('R-53: React shows an error later, and `ref` reaches the input', async ({
  page,
}) => {
  await load(page)
  const terms = page.locator('#react-terms')
  await expect(page.locator('#react-terms-error')).toHaveCount(0)
  await page.locator('#react-check').click()
  await expect(terms).toBeFocused()
  await expect(page.locator('#react-terms-error')).toHaveRole('alert')
  await expect(terms).toHaveAttribute('aria-invalid', 'true')
  await expect(terms).toHaveAccessibleDescription(/Agree to the terms first\.$/)
  await expect(page.locator('#react-plan')).toHaveAttribute(
    'aria-invalid',
    'true',
  )
  await expect(page.locator('#react-plan')).toHaveAccessibleDescription(
    /Choose a plan\.$/,
  )
  await terms.check()
  await expect(page.locator('#react-terms-error')).toHaveCount(0)
  await expect(terms).not.toHaveAttribute('aria-invalid')

  // The group's error and look come and go too.
  const toppings = page.locator('#react-toppings')
  await page.locator('#react-Olives').uncheck()
  await expect(toppings).toHaveAttribute('data-invalid', '')
  await expect(toppings).toHaveAccessibleDescription(
    /^As many as you like\. (! ?)?Choose at least one\.$/,
  )
  await page.locator('#react-Basil').check()
  await expect(toppings).not.toHaveAttribute('data-invalid')
})

for (const id of [
  'mon',
  'plan-1',
  'alerts',
  'end-switch',
  'react-alerts',
  'react-plan-1',
]) {
  test(`R-54: ${id}: the whole row can be pressed, and is at least 44px tall`, async ({
    page,
  }) => {
    await load(page)
    const input = page.locator(`#${id}`)
    const place = row(page, id)
    // Wider than its words, so that the press below lands on neither.
    await place.evaluate((el) => (el.style.width = '20rem'))
    await place.scrollIntoViewIfNeeded()
    const box = (await place.boundingBox())!
    expect(box.height).toBeGreaterThanOrEqual(44)
    const before = await input.isChecked()
    // The far corners: no text, no input.
    await place.click({ position: { x: box.width - 3, y: 3 } })
    expect(await input.isChecked()).toBe(!before)
    if (id.startsWith('plan') || id.startsWith('react-plan')) return
    await place.click({ position: { x: box.width - 3, y: box.height - 3 } })
    expect(await input.isChecked()).toBe(before)
    // The input itself.
    await input.click()
    expect(await input.isChecked()).toBe(!before)
  })
}

test('R-54: a link in a hint opens, and does not change the control', async ({
  page,
}) => {
  await load(page)
  for (const [id, link, hash] of [
    ['terms', '#terms-link', '#terms-text'],
    ['react-alerts', '#react-alerts-hint a', '#alerts'],
  ] as const) {
    await page.locator(link).click()
    await expect(page).toHaveURL(new RegExp(`${hash}$`))
    await expect(page.locator(`#${id}`)).not.toBeChecked()
  }
})

test('R-54: a link in a label opens too, and the words beside it still press', async ({
  page,
}) => {
  await load(page)
  const linked = page.locator('#react-linked')
  await expect(linked).toHaveAccessibleName('I follow the rules here')
  await page.locator('label[for="react-linked"] a').click()
  await expect(page).toHaveURL(/#rules$/)
  await expect(linked).not.toBeChecked()
  // Not its middle, where the link is.
  await page
    .locator('label[for="react-linked"]')
    .click({ position: { x: 4, y: 12 } })
  await expect(linked).toBeChecked()
})

test('R-54: a checkbox on its own has a 44px touch area', async ({ page }) => {
  await load(page)
  const lone = page.locator('#lone')
  await lone.scrollIntoViewIfNeeded()
  const box = (await lone.boundingBox())!
  expect([box.width, box.height]).toEqual([24, 24])
  const middle = { x: box.x + 12, y: box.y + 12 }
  const hits = (x: number, y: number) =>
    page.evaluate(
      ([x, y]) => document.elementFromPoint(x!, y!)?.id === 'lone',
      [middle.x + x, middle.y + y],
    )
  for (const [x, y] of [
    [-21, 0],
    [21, 0],
    [0, -21],
    [0, 21],
  ] as const)
    expect(await hits(x, y), `${x}, ${y}`).toBe(true)
  expect(await hits(24, 0)).toBe(false)
  await page.mouse.click(middle.x - 20, middle.y - 20)
  await expect(lone).toBeChecked()
})

test('R-54: forms, reset, required and disabled stay the browser’s', async ({
  page,
}) => {
  await load(page)
  const data = () =>
    page
      .locator('#demo-form')
      .evaluate((form: HTMLFormElement) =>
        [...new FormData(form).entries()].map((entry) => entry.join('=')),
      )
  expect(await data()).toEqual(['days=mon', 'plan=free', 'alerts=on'])
  const valid = () =>
    page
      .locator('#demo-form')
      .evaluate((form: HTMLFormElement) => form.checkValidity())
  expect(await valid()).toBe(false)
  await page.locator('#terms').check()
  expect(await valid()).toBe(true)
  await page.locator('#tue').check()
  await page.locator('#plan-1').check()
  await page.locator('#alerts').uncheck()
  expect(await data()).toEqual(['terms=on', 'days=mon', 'days=tue', 'plan=pro'])
  await page.locator('#reset').click()
  expect(await data()).toEqual(['days=mon', 'plan=free', 'alerts=on'])

  await expect(page.locator('#plan-2')).toBeDisabled()
  for (const id of ['all-disabled-0', 'all-disabled-1'])
    await expect(page.locator(`#${id}`)).toBeDisabled()
  const disabled = row(page, 'off-disabled')
  await disabled.click({ position: { x: 60, y: 20 }, force: true })
  await expect(page.locator('#off-disabled')).not.toBeChecked()
})

test('R-54: in React, a RadioGroup is part of a form only with a name', async ({
  page,
}) => {
  await load(page)
  await page.locator('#react-submit').click()
  await expect(page.locator('#react-sent')).toHaveText(
    '[["kind","b"],["news","yes"]]',
  )
  await page.locator('#react-named-0').check()
  await page.locator('#react-named-switch').uncheck()
  await page.locator('#react-submit').click()
  await expect(page.locator('#react-sent')).toHaveText('[["kind","a"]]')
  await page.locator('#react-reset').click()
  await page.locator('#react-submit').click()
  await expect(page.locator('#react-sent')).toHaveText(
    '[["kind","b"],["news","yes"]]',
  )
})

test('R-54: the keyboard is the browser’s: Space, and arrows in a radio group', async ({
  page,
}) => {
  await load(page)
  await page.locator('#tue').focus()
  await page.keyboard.press('Space')
  await expect(page.locator('#tue')).toBeChecked()
  await page.locator('#alerts').focus()
  await page.keyboard.press('Space')
  await expect(page.locator('#alerts')).not.toBeChecked()
  await page.locator('#react-size-0').focus()
  await page.keyboard.press('ArrowDown')
  await expect(page.locator('#react-size-1')).toBeChecked()
  await expect(page.locator('#react-size-1')).toBeFocused()
  await expect(page.locator('#react-log')).toHaveText('size l')
})

test('R-55: partly ticked at first, until the user presses it', async ({
  page,
}) => {
  await load(page)
  const mixed = page.locator('#mixed')
  expect(await style(mixed, 'clip-path', '::before')).toContain('inset')
  expect(await style(mixed, 'visibility', '::before')).toBe('visible')
  await mixed.click()
  expect(await isMixed(mixed)).toBe(false)
  await expect(mixed).toBeChecked()
  expect(await style(mixed, 'clip-path', '::before')).toContain('polygon')
  // Starting the script again, as after a page swap, does not bring it back.
  await page.evaluate(() =>
    document.dispatchEvent(new Event('astro:page-load')),
  )
  expect(await isMixed(mixed)).toBe(false)
  // No radio button looks partly ticked, though `:indeterminate` matches it while none is chosen.
  const none = page.locator('#none-0')
  expect(await none.evaluate((el) => el.matches(':indeterminate'))).toBe(true)
  expect(await style(none, 'visibility', '::before')).toBe('hidden')
})

test('R-55: in React it follows the parent, also after a press', async ({
  page,
}) => {
  await load(page)
  const all = page.locator('#react-all')
  const one = (name: string) => page.locator(`#react-${name}`)
  await expect.poll(() => isMixed(all)).toBe(true)
  await all.click()
  await expect(one('Cheese')).toBeChecked()
  await expect(all).toBeChecked()
  expect(await isMixed(all)).toBe(false)
  await one('Basil').uncheck()
  await expect(all).not.toBeChecked()
  expect(await isMixed(all)).toBe(true)
  await one('Cheese').uncheck()
  await one('Olives').uncheck()
  expect(await isMixed(all)).toBe(false)

  // Its parent keeps it as it is, and does not render again.
  const always = page.locator('#react-mixed')
  await always.click()
  await expect.poll(() => isMixed(always)).toBe(true)
  await expect(always).not.toBeChecked()
  // Uncontrolled, the press ticks it, and it still looks partly ticked.
  const free = page.locator('#react-mixed-free')
  await free.click()
  await expect(free).toBeChecked()
  expect(await isMixed(free)).toBe(true)
})

test('R-56: React reports each change once; a parent that keeps its value gets it back', async ({
  page,
}) => {
  await load(page)
  const log = page.locator('#react-log')
  await page.locator('#react-terms').click()
  await page.locator('#react-free').click()
  await page.locator('#react-held').click()
  await page.locator('#react-alerts').click()
  await page.locator('#react-plan-1').click()
  await page.locator('#react-fixed-1').click()
  await expect(log).toHaveText(
    'terms true, free true, held true, alerts true, plan pro, fixed b',
  )
  for (const id of ['terms', 'free', 'alerts', 'plan-1', 'fixed-0'])
    await expect(page.locator(`#react-${id}`)).toBeChecked()
  for (const id of ['held', 'plan-0', 'fixed-1'])
    await expect(page.locator(`#react-${id}`)).not.toBeChecked()
})

/** Opens the page with the demo's React code held back; returns what lets it load. */
async function holdReact(page: Page) {
  let release!: () => void
  const gate = new Promise<void>((resolve) => (release = resolve))
  await page.route(/ReactChoicesDemo.*\.js/, async (route) => {
    await gate
    await route.continue()
  })
  await page.goto('/choices/', { waitUntil: 'commit' })
  await expect(page.locator('#react-fixed')).toBeAttached()
  await expect(page.locator('astro-island[ssr]')).toHaveCount(1)
  return release
}

test('R-56: an early change its parent ignores is taken back, though nothing renders again', async ({
  page,
}) => {
  const release = await holdReact(page)
  const box = page.locator('#react-mixed')
  await box.evaluate((el: HTMLInputElement) => el.click())
  await expect(box).toBeChecked()
  release()
  await expect(page.locator('astro-island[ssr]')).toHaveCount(0)
  await expect(box).not.toBeChecked()
  await expect.poll(() => isMixed(box)).toBe(true)
  await expect(page.locator('#react-log')).toHaveText('none')
})

test('R-56: a change made before React hydrates is kept and reported once', async ({
  page,
}) => {
  const release = await holdReact(page)
  // In the page itself: a Playwright click can wait for the held-back script.
  for (const id of [
    'terms',
    'free',
    'held',
    'alerts',
    'plan-1',
    'size-1',
    'fixed-1',
  ])
    await page
      .locator(`#react-${id}`)
      .evaluate((el: HTMLInputElement) => el.click())
  release()

  const log = page.locator('#react-log')
  await expect(log).toHaveText(
    'terms true, free true, held true, alerts true, plan pro, size l, fixed b',
  )
  const expectKept = async () => {
    for (const id of ['terms', 'free', 'alerts', 'plan-1', 'size-1', 'fixed-0'])
      await expect(page.locator(`#react-${id}`)).toBeChecked()
    for (const id of ['held', 'plan-0', 'size-0', 'fixed-1'])
      await expect(page.locator(`#react-${id}`)).not.toBeChecked()
  }
  await expectKept()
  // Without the fix, a controlled box unticked itself at the next render.
  await page.locator('#react-render').click()
  await expect(page.locator('#react-renders')).toHaveText('1')
  await expectKept()
  // And the next change is an ordinary one.
  await page.locator('#react-held').click()
  await expect(log).toHaveText(/fixed b, held true$/)
  await expect(page.locator('#react-held')).not.toBeChecked()
})

test('R-57: the focus ring shows for the keyboard, also after arrow keys, not for a press', async ({
  page,
}) => {
  await load(page)
  const ring = (id: string) =>
    style(page.locator(`#${id}`), 'outline-style').then((s) => s === 'solid')
  await page.locator('#plan-0').click()
  expect(await ring('plan-0')).toBe(false)
  // WebKit does not focus a radio button that was pressed.
  await page.locator('#plan-0').focus()
  await page.keyboard.press('ArrowDown')
  await expect(page.locator('#plan-1')).toBeFocused()
  expect(await ring('plan-1')).toBe(true)
  expect(await ring('plan-0')).toBe(false)
  await page.keyboard.press('ArrowUp')
  expect(await ring('plan-1')).toBe(false)
  expect(await ring('plan-0')).toBe(true)
  for (const id of ['mon', 'alerts']) {
    await page.locator(`#${id}`).click()
    expect(await ring(id), id).toBe(false)
  }
})

/** The WCAG contrast of two opaque `rgb()` colours. */
function contrast(a: string, b: string): number {
  const luminance = (colour: string) => {
    const [r, g, bl] = colour
      .match(/[\d.]+/g)!
      .slice(0, 3)
      .map((part) => {
        const c = Number(part) / 255
        return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
      })
    return 0.2126 * r! + 0.7152 * g! + 0.0722 * bl!
  }
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (light! + 0.05) / (dark! + 0.05)
}

for (const colorScheme of ['light', 'dark'] as const) {
  test(`R-58: edges and marks have enough contrast, also with an error (${colorScheme})`, async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme })
    await load(page)
    const around = await style(
      page.locator('section[aria-label="States"]'),
      'background-color',
    )
    for (const id of [
      'off',
      'on',
      'mixed',
      'invalid',
      'invalid-on',
      'switch-off',
      'switch-on',
      'switch-invalid',
      'none-0',
      'red',
      'plan-0',
    ]) {
      const input = page.locator(`#${id}`)
      const edge = await style(input, 'border-top-color')
      expect(contrast(edge, around), `${id}: edge`).toBeGreaterThanOrEqual(3)
      if ((await style(input, 'visibility', '::before')) === 'hidden') continue
      const mark = await style(input, 'background-color', '::before')
      const fill = await style(input, 'background-color')
      expect(contrast(mark, fill), `${id}: mark`).toBeGreaterThanOrEqual(3)
    }
  })
}

test('R-58: selected looks like the primary button, and its tokens change it', async ({
  page,
}) => {
  await load(page)
  const on = page.locator('#on')
  const resolve = (token: string) =>
    page.evaluate((name) => {
      const probe = document.body.appendChild(document.createElement('i'))
      probe.style.color = `var(${name})`
      const color = getComputedStyle(probe).color
      probe.remove()
      return color
    }, token)
  expect(await style(on, 'background-color')).toBe(
    await resolve('--sf-button-primary-bg'),
  )
  await page.addStyleTag({
    content:
      ':root { --sf-choice-checked-bg: rgb(0, 90, 0); --sf-choice-size: 30px; --sf-radius-choice: 2px }',
  })
  expect(await style(on, 'background-color')).toBe('rgb(0, 90, 0)')
  expect(await style(on, 'width')).toBe('30px')
  expect(await style(on, 'border-top-left-radius')).toBe('2px')
  // Still level with its first line, and the row still fits it.
  const box = (await on.boundingBox())!
  const line = (await page.locator('label[for="on"]').evaluate((el) => {
    const range = document.createRange()
    range.selectNodeContents(el)
    return range.getBoundingClientRect().toJSON()
  })) as DOMRect
  expect(
    Math.abs(box.y + box.height / 2 - (line.y + line.height / 2)),
  ).toBeLessThanOrEqual(1.5)
})

test('R-58: errors and disabled differ by more than colour', async ({
  page,
}) => {
  await load(page)
  for (const id of ['invalid', 'invalid-on', 'switch-invalid', 'none-0', 'red'])
    expect(
      await style(page.locator(`#${id}`), 'box-shadow'),
      `${id}: thicker edge`,
    ).toContain('0px 0px 0px 1px inset')
  expect(await style(page.locator('#off'), 'box-shadow')).not.toContain(
    '1px inset',
  )
  const danger = await style(page.locator('#invalid-error'), 'color')
  for (const id of ['invalid', 'invalid-on', 'red'])
    expect(
      await style(page.locator(`#${id}`), 'border-top-color'),
      `${id}: edge`,
    ).toBe(danger)
  for (const id of ['off-disabled', 'switch-disabled', 'all-disabled-0']) {
    const input = page.locator(`#${id}`)
    expect(await style(input, 'border-top-style'), id).toBe('dashed')
    expect(await style(input, 'cursor'), id).toBe('not-allowed')
    expect(Number(await style(input, 'opacity')), id).toBeLessThan(1)
  }
})

test('R-58: hovering the row shows on its control, not when disabled', async ({
  page,
}, info) => {
  test.skip(info.project.name.startsWith('mobile-'), 'needs a mouse')
  await load(page)
  for (const [id, shows] of [
    ['off', true],
    ['on', true],
    ['invalid', true],
    ['off-disabled', false],
  ] as const) {
    const before = await style(page.locator(`#${id}`), 'box-shadow')
    await page.locator(`label[for="${id}"]`).hover({ force: true })
    const after = await style(page.locator(`#${id}`), 'box-shadow')
    expect(after !== before, id).toBe(shows)
  }
})

test('R-58: printed with its background, or a ticked box would look empty', async ({
  page,
}) => {
  await load(page)
  expect(
    await page.locator('#on').evaluate((el) => {
      const own = getComputedStyle(el)
      return (
        own.getPropertyValue('print-color-adjust') ||
        own.getPropertyValue('-webkit-print-color-adjust')
      )
    }),
  ).toBe('exact')
})

test('R-58: every state is visible in forced colours', async ({
  page,
}, info) => {
  test.skip(
    info.project.name.includes('webkit'),
    "Playwright's WebKit does not apply forced colours",
  )
  await page.emulateMedia({ forcedColors: 'active' })
  await load(page)
  const system = (name: string) =>
    page.evaluate((color) => {
      const probe = document.body.appendChild(document.createElement('i'))
      probe.style.cssText = `forced-color-adjust: none; color: ${color}`
      const found = getComputedStyle(probe).color
      probe.remove()
      return found
    }, name)
  const [canvas, canvasText, highlight, highlightText, gray] =
    await Promise.all(
      ['Canvas', 'CanvasText', 'Highlight', 'HighlightText', 'GrayText'].map(
        system,
      ),
    )
  const look = async (id: string) => {
    const input = page.locator(`#${id}`)
    return {
      edge: await style(input, 'border-top-color'),
      fill: await style(input, 'background-color'),
      mark: await style(input, 'background-color', '::before'),
      shown: await style(input, 'visibility', '::before'),
    }
  }
  expect(await look('off')).toMatchObject({
    edge: canvasText,
    fill: canvas,
    shown: 'hidden',
  })
  for (const id of ['on', 'mixed', 'switch-on'])
    expect(await look(id), id).toEqual({
      edge: highlight,
      fill: highlight,
      mark: highlightText,
      shown: 'visible',
    })
  expect(await look('plan-0')).toEqual({
    edge: highlight,
    fill: canvas,
    mark: highlight,
    shown: 'visible',
  })
  expect(await look('switch-off')).toMatchObject({
    edge: canvasText,
    fill: canvas,
    mark: canvasText,
  })
  for (const id of ['on-disabled', 'mixed-disabled', 'all-disabled-0'])
    expect(await look(id), id).toEqual({
      edge: gray,
      fill: canvas,
      mark: gray,
      shown: 'visible',
    })
  for (const id of ['invalid', 'invalid-on', 'none-0', 'red'])
    expect(
      await style(page.locator(`#${id}`), 'border-top-width'),
      `${id}: thicker edge`,
    ).toBe('3px')

  if (info.project.name.startsWith('mobile-')) return // No hover.
  await page.locator('label[for="on"]').hover()
  expect(await style(page.locator('#on'), 'box-shadow')).toContain(highlight!)
})

test('R-58: the knob slides to the other end, also right to left, not under reduced motion', async ({
  page,
}) => {
  await load(page)
  // Where it sits: its margin on the left and on the right. A logical margin, so right to left it
  // is on the right (SUB-38: not `:dir()`, which Next.js's CSS build breaks).
  const knob = async (id: string) =>
    `${await style(page.locator(`#${id}`), 'margin-left', '::before')} ${await style(page.locator(`#${id}`), 'margin-right', '::before')}`
  expect(await knob('switch-off')).toBe('0px 0px')
  expect(await knob('switch-on')).toBe('18px 0px')
  expect(await knob('rtl-off')).toBe('0px 0px')
  expect(await knob('rtl-on')).toBe('0px 18px')
  expect(
    await style(page.locator('#switch-off'), 'transition-duration', '::before'),
  ).not.toBe('0s')
  await page.locator('#switch-off').click()
  await settled(page.locator('#switch-off'))
  expect(await knob('switch-off')).toBe('18px 0px')

  await page.emulateMedia({ reducedMotion: 'reduce' })
  const duration = await style(
    page.locator('#switch-off'),
    'transition-duration',
    '::before',
  )
  expect(duration).toBe('0s')
})

for (const name of ['field', 'choice']) {
  test(`R-58: the look does not depend on load order (${name} last)`, async ({
    page,
  }) => {
    await load(page)
    const look = () =>
      page
        .locator('.sf-choice, .sf-choice *, .sf-choice-group > *')
        .evaluateAll((all) =>
          all.map((el) => {
            const s = getComputedStyle(el)
            return [s.gridColumnStart, s.margin, s.fontSize, s.color, s.border]
          }),
        )
    const before = await look()
    await page.addStyleTag({
      path: `../../packages/core/dist/styles/${name}.css`,
    })
    expect(await look()).toEqual(before)
  })
}

test('R-58: long words wrap, and nothing is wider than a 320px screen', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 700 })
  await load(page)
  expect(
    await page.evaluate(
      () =>
        document.documentElement.scrollWidth -
        document.documentElement.clientWidth,
    ),
  ).toBeLessThanOrEqual(0)
  const long = row(page, 'long')
  expect(
    await long.evaluate((el) => el.scrollWidth - el.clientWidth),
  ).toBeLessThanOrEqual(0)
  // Its control keeps its size, beside the first line.
  const box = (await page.locator('#long').boundingBox())!
  expect([box.width, box.height]).toEqual([24, 24])
  expect(box.y - (await long.boundingBox())!.y).toBeLessThanOrEqual(11)
})

/** Where a row's parts are, from the control's id. */
const places = (page: Page, id: string) =>
  row(page, id).evaluate((el) => {
    const at = (part: Element | null) => {
      if (!part) return undefined
      const { left, right, top, bottom, width } = part.getBoundingClientRect()
      return { left, right, top, bottom, width }
    }
    return {
      row: at(el)!,
      control: at(el.querySelector('.sf-choice__input'))!,
      label: at(el.querySelector('.sf-choice__label'))!,
      hint: at(el.querySelector('.sf-field__hint')),
      error: at(el.querySelector('.sf-field__error')),
      line: parseFloat(getComputedStyle(el).lineHeight),
    }
  })

test('R-224: with indicator="end" the control is after the words, at the end of the row', async ({
  page,
}) => {
  await load(page)
  for (const id of ['end-switch', 'end-box', 'react-end', 'end-long']) {
    const { row, control, label, hint, error, line } = await places(page, id)
    expect(Math.abs(control.right - row.right), id).toBeLessThan(0.6)
    expect(Math.abs(label.left - row.left), id).toBeLessThan(0.6)
    // Level with the first line, as before the words (R-58).
    const middle = (control.top + control.bottom) / 2
    expect(Math.abs(middle - (label.top + line / 2)), id).toBeLessThan(1)
    // The hint and error are under the words, never under the control.
    let above = label
    for (const part of [hint, error]) {
      if (!part) continue
      expect(Math.abs(part.left - label.left), id).toBeLessThan(0.6)
      expect(part.right, id).toBeLessThanOrEqual(control.left)
      expect(part.top, id).toBeGreaterThanOrEqual(above.bottom - 0.6)
      above = part
    }
  }
  // Without it, before the words as ever.
  const before = await places(page, 'alerts')
  expect(before.control.right).toBeLessThan(before.label.left)
  // A row as wide as its words has the box next to them.
  const fit = await places(page, 'end-fit')
  expect(fit.row.width).toBeLessThan(250)
  expect(fit.control.left - fit.label.right).toBeCloseTo(12, 0)
})

test('R-224: after the words, the name, description and reading order stay', async ({
  page,
}) => {
  await load(page)
  for (const [id, name, description] of [
    ['end-switch', 'Weekly summary', 'Every Monday morning.'],
    ['react-end', 'React summary', 'Every Friday.'],
  ] as const) {
    const control = page.locator(`#${id}`)
    await expect(control).toHaveAccessibleName(name)
    await expect(control).toHaveAccessibleDescription(description)
    expect(
      await control.evaluate(
        (el) => el === el.parentElement!.firstElementChild,
      ),
    ).toBe(true)
  }
})

test('R-224: right to left it is on the left, and long words keep their room at 320px', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 700 })
  await load(page)
  const rtl = await places(page, 'end-rtl')
  expect(Math.abs(rtl.control.left - rtl.row.left)).toBeLessThan(0.6)
  expect(rtl.label.left).toBeGreaterThan(rtl.control.right)
  const { row, control, label } = await places(page, 'end-long')
  expect(control.width).toBeCloseTo(24, 1)
  expect(label.right).toBeLessThanOrEqual(control.left)
  expect(row.right).toBeLessThanOrEqual(320)
})

test('overview: the checkbox, radio and switch cards are the real ones', async ({
  page,
}) => {
  await page.goto('/')
  await page.getByText('Send me a copy', { exact: true }).click()
  await expect(page.locator('#gallery-checkbox')).not.toBeChecked()
  await page.getByText('I will collect it', { exact: true }).click()
  await expect(page.locator('#gallery-radio-1')).toBeChecked()
  await page.getByText('Weekly summary', { exact: true }).click()
  await expect(page.locator('#gallery-switch')).not.toBeChecked()
})
