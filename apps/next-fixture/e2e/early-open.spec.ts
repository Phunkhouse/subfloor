import { expect, test, type Page } from '@playwright/test'

// A component opened before React hydrates (SUB-21), where nothing has set the core up yet: the
// browser alone opened it. The playground's early-open.spec.ts covers the other browsers.

/** Opens the page with all its scripts held back; returns what lets them load. */
async function holdScripts(page: Page, path = '/early') {
  let release!: () => void
  const gate = new Promise<void>((resolve) => (release = resolve))
  await page.route(/\/_next\/static\/.*\.js/, async (route) => {
    await gate
    await route.continue()
  })
  await page.goto(path, { waitUntil: 'commit' })
  await expect(page.locator('#modal-trigger')).toBeVisible()
  await expect(page.locator('#popover')).not.toHaveAttribute('data-state')
  return async () => {
    release()
    await expect(page.locator('#menu')).toHaveAttribute('data-state')
    await page.waitForTimeout(300)
  }
}

const press = (page: Page, id: string) =>
  page.locator(`#${id}-trigger`).evaluate((button: HTMLButtonElement) => {
    button.focus()
    button.click()
  })

for (const id of ['popover', 'controlled', 'held', 'modal', 'nav']) {
  test(`${id}: opened before React, it stays open and is reported, like its close`, async ({
    page,
  }) => {
    const hydrate = await holdScripts(page)
    const panel = page.locator(`#${id}`)
    await press(page, id)
    await expect(panel).toBeVisible()
    await hydrate()
    await expect(page.locator('#log')).toHaveText(`${id} true`)
    await expect(panel).toHaveAttribute('data-state', 'open')
    await page.keyboard.press('Escape')
    await expect(panel).toBeHidden()
    await expect(page.locator('#log')).toHaveText(
      `${id} true, ${id} false escape`,
    )
  })
}

test('opened before React and wanted open by React, it is not reported', async ({
  page,
}) => {
  const hydrate = await holdScripts(page, '/early/start-open')
  await press(page, 'popover')
  await expect(page.locator('#popover')).toBeVisible()
  await hydrate()
  await expect(page.locator('#popover')).toHaveAttribute('data-state', 'open')
  await expect(page.locator('#log')).toHaveText('none')
  await page.keyboard.press('Escape')
  await expect(page.locator('#log')).toHaveText('popover false escape')
})

test('opened and closed before React, it is not reported', async ({ page }) => {
  const hydrate = await holdScripts(page)
  await press(page, 'popover')
  await expect(page.locator('#popover')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.locator('#popover')).toBeHidden()
  await hydrate()
  await expect(page.locator('#log')).toHaveText('none')
})

test('R-19: a menu opened before React gets focus on its first item', async ({
  page,
}) => {
  const hydrate = await holdScripts(page)
  await press(page, 'menu')
  await expect(page.locator('#menu')).toBeVisible()
  await expect(page.locator('#menu-trigger')).toBeFocused()
  await hydrate()
  await expect(page.getByRole('menuitem', { name: 'Edit' })).toBeFocused()
})

test('R-19: a menu opened before React does not take focus from where the user moved it', async ({
  page,
}) => {
  const hydrate = await holdScripts(page)
  await press(page, 'menu')
  await expect(page.locator('#menu')).toBeVisible()
  await page.locator('#elsewhere').focus()
  await hydrate()
  await expect(page.locator('#elsewhere')).toBeFocused()
})

for (const when of ['before', 'after']) {
  test(`a modal opened ${when} React and then removed lets the page scroll again`, async ({
    page,
  }) => {
    const hydrate = await holdScripts(page)
    if (when === 'before') await press(page, 'modal')
    await hydrate()
    if (when === 'after') await press(page, 'modal')
    await expect(page.locator('#modal')).toHaveAttribute('data-state', 'open')
    // Locked: the body is pinned only with a classic scrollbar (decision 0021), so the attribute
    // and the root's overflow say it.
    const locked = () =>
      page.evaluate(() => [
        document.documentElement.hasAttribute('data-sf-scroll-lock'),
        getComputedStyle(document.documentElement).overflowY,
        getComputedStyle(document.body).position,
      ])
    expect((await locked()).slice(0, 2)).toEqual([true, 'hidden'])
    await page.locator('#remove').click()
    await expect(page.locator('#modal')).toHaveCount(0)
    await expect.poll(locked).toEqual([false, 'visible', 'static'])
    // The rest of the page works again.
    await page.locator('#elsewhere').click()
    await expect(page.locator('#elsewhere')).toBeFocused()
  })
}

test('R-36: a Segmented choice made before React is reported once', async ({
  page,
}) => {
  const hydrate = await holdScripts(page)
  const compact = page.locator('#segmented input[value="compact"]')
  await compact.evaluate((input: HTMLInputElement) => input.click())
  await hydrate()
  await expect(page.locator('#log')).toHaveText('compact')
  await expect(compact).toBeChecked()
})

for (const [id, line, kept] of [
  ['ticked', 'ticked true', true],
  ['unticked', 'unticked true', false],
  ['switch', 'switch true', true],
  ['plan-1', 'plan pro', true],
] as const) {
  test(`R-56: ${id}: a change made before React is reported once, and shows what the parent wants`, async ({
    page,
  }) => {
    const hydrate = await holdScripts(page)
    const input = page.locator(`#${id}`)
    await input.evaluate((el: HTMLInputElement) => el.click())
    await hydrate()
    await expect(page.locator('#log')).toHaveText(line)
    await expect(input).toBeChecked({ checked: kept })
  })
}

for (const [id, line, kept] of [
  ['disclosure', 'disclosure true', true],
  ['shown', 'shown true', true],
  ['kept-closed', 'kept-closed true', false],
] as const) {
  test(`R-149: ${id}: a disclosure opened before React is reported once, and shows what the parent wants`, async ({
    page,
  }) => {
    const hydrate = await holdScripts(page)
    const details = page.locator(`#${id}`)
    await details.locator('summary').evaluate((el: HTMLElement) => el.click())
    await hydrate()
    await expect(page.locator('#log')).toHaveText(line)
    await expect(details).toHaveJSProperty('open', kept)
    // A press after React is reported too, once.
    await details.locator('summary').click()
    await expect(page.locator('#log')).toHaveText(
      kept ? `${line}, ${id} false` : `${line}, ${id} true`,
    )
    // Closed again: by the press, or by a parent that keeps it closed.
    await expect(details).toHaveJSProperty('open', false)
  })
}

for (const [id, entered, shown] of [
  ['query', 'hi', 'hi'],
  ['kept', 'hi', ''],
  ['note', 'hi', 'hi'],
  ['unit', 'pcs', 'pcs'],
  ['day', '2026-12-08', '2026-12-08'],
  ['fixed', '2026-12-08', '2026-11-30'],
  ['time', '09:15', '09:15'],
  ['held-time', '09:15', '14:30'],
] as const) {
  test(`R-59: ${id}: a value entered before React is reported once, and shows what the parent wants`, async ({
    page,
  }) => {
    const hydrate = await holdScripts(page)
    const control = page.locator(`#${id}`)
    await control.evaluate((el, value) => {
      ;(el as HTMLInputElement).value = value
      for (const type of ['input', 'change'])
        el.dispatchEvent(new Event(type, { bubbles: true }))
    }, entered)
    await hydrate()
    await expect(page.locator('#log')).toHaveText(`${id} ${entered}`)
    await expect(control).toHaveValue(shown)
  })
}

for (const [id, shown] of [
  ['stay', ['2026-12-08', '2026-12-10']],
  ['held-stay', ['2026-11-20', '2026-11-22']],
] as const) {
  test(`R-176: ${id}: a range entered before React is reported once, and shows what the parent wants`, async ({
    page,
  }) => {
    const hydrate = await holdScripts(page)
    const fields = page.locator(`#${id} input`)
    for (const [i, value] of ['2026-12-08', '2026-12-10'].entries())
      await fields.nth(i).evaluate((el, entered) => {
        ;(el as HTMLInputElement).value = entered
        for (const type of ['input', 'change'])
          el.dispatchEvent(new Event(type, { bubbles: true }))
      }, value)
    await hydrate()
    await expect(page.locator('#log')).toHaveText(`${id} 2026-12-08/2026-12-10`)
    await expect(fields.nth(0)).toHaveValue(shown[0])
    await expect(fields.nth(1)).toHaveValue(shown[1])
    await expect(page.locator(`#${id}`)).toHaveAttribute('data-enhanced', '')
  })
}

for (const [id, line, shown] of [
  ['qty', 'qty 2.5', '2,5'],
  ['held-qty', 'held-qty 2.5', '1'],
] as const) {
  test(`R-102: ${id}: a number typed before React is reported once, and shows what the parent wants`, async ({
    page,
  }) => {
    const hydrate = await holdScripts(page)
    const control = page.locator(`#${id}`)
    await control.evaluate((el) => {
      ;(el as HTMLInputElement).value = '2,5'
      for (const type of ['input', 'change'])
        el.dispatchEvent(new Event(type, { bubbles: true }))
    })
    await hydrate()
    await expect(page.locator('#log')).toHaveText(line)
    await expect(control).toHaveValue(shown)
  })
}

test('R-225: a file chosen before React is named and reported once', async ({
  page,
}) => {
  const hydrate = await holdScripts(page)
  await page.locator('#file').setInputFiles({
    name: 'report.pdf',
    mimeType: 'application/pdf',
    buffer: Buffer.from('contents'),
  })
  await hydrate()
  await expect(page.locator('#log')).toHaveText('file report.pdf')
  await expect(page.locator('.sf-file__name')).toHaveText('report.pdf')
})

test('R-127: a modal with keepMounted={false} opened before React gets its contents when React hydrates', async ({
  page,
}) => {
  const hydrate = await holdScripts(page)
  const panel = page.locator('#lazy')
  await press(page, 'lazy')
  await expect(panel).toBeVisible()
  await expect(page.locator('#lazy-text')).toHaveCount(0)
  await hydrate()
  await expect(page.locator('#log')).toHaveText('lazy true')
  await expect(page.locator('#lazy-text')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(panel).toBeHidden()
  await expect(page.locator('#lazy-text')).toHaveCount(0)
})
