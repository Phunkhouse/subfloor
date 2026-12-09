import { expect, test, type Page } from '@playwright/test'

// Button and ButtonLink in Next.js (R-43, R-46), in production and in Strict Mode. The App Router
// puts React on the document, so this also shows that the core's listeners come first.

/**
 * Holds the page's timers of exactly this delay until `release()`; later ones then run at once. So
 * work never ends before the test says so, however slow the machine. Call it before `load`.
 * `started()` is how many were held.
 */
async function holdTimers(page: Page, delay: number) {
  await page.addInitScript((held) => {
    const real = window.setTimeout
    const runs: (() => void)[] = []
    const w = window as unknown as { started: number; release: () => void }
    let open = false
    w.started = 0
    w.release = () => {
      open = true
      for (const run of runs.splice(0)) run()
    }
    window.setTimeout = ((run: () => void, ms?: number, ...rest: unknown[]) => {
      if (ms !== held) return real(run, ms, ...rest)
      w.started++
      if (open) return real(run, 0)
      runs.push(run)
      return -1
    }) as typeof window.setTimeout
  }, delay)
  return {
    started: () =>
      page.evaluate(() => (window as unknown as { started: number }).started),
    release: () =>
      page.evaluate(() =>
        (window as unknown as { release: () => void }).release(),
      ),
  }
}

async function load(page: Page) {
  await page.goto('/button')
  // The page is hydrated once React has put its own keys on the button.
  await page.waitForFunction(() =>
    Object.keys(document.querySelector('#save')!).some((key) =>
      key.startsWith('__react'),
    ),
  )
  await page.waitForTimeout(300)
}

test('quick real presses run the work once, by click and by form action', async ({
  page,
}) => {
  // The work is still running for every press, so a second start is a press that got through.
  const work = await holdTimers(page, 600)
  await load(page)
  const save = page.locator('#save')
  await save.dblclick({ force: true })
  await expect(save).toHaveAttribute('aria-busy', 'true')
  await expect(page.locator('#saves')).toHaveText('1')
  expect(await work.started()).toBe(1)

  const send = page.locator('#send')
  await send.dblclick({ force: true })
  await expect(send).toHaveAttribute('aria-busy', 'true')
  await page.locator('#field').focus()
  await page.keyboard.press('Enter')
  await page
    .locator('#form')
    .evaluate((form: HTMLFormElement) => form.requestSubmit())
  // React would start a second send only after the first: let them all end, then count.
  await work.release()
  await expect(send).not.toHaveAttribute('aria-busy')
  await page.waitForTimeout(300)
  expect(await work.started()).toBe(2)
  await expect(page.locator('#sends')).toHaveText('1')
  await expect(page.locator('#saves')).toHaveText('1')
})

test('ButtonLink shows that its page loads with useLinkStatus, and its clicks still work', async ({
  page,
}) => {
  await load(page)
  const link = page.locator('#slow')
  const spinner = link.locator('.sf-button__spinner')
  await expect(spinner).toBeHidden()
  await link.click()
  await expect(spinner).toBeVisible()
  await expect(link).toHaveAccessibleName('Slow page')
  // Still loading: another click is not blocked.
  const blocked = await link.evaluate((el) => {
    let reached = false
    el.addEventListener('click', () => (reached = true), { once: true })
    ;(el as HTMLElement).click()
    return !reached
  })
  expect(blocked).toBe(false)
  await expect(page.getByRole('heading', { name: 'Slow page' })).toBeVisible()
})

test("R-136, R-157: a count on an icon-only button's corner, in its name, survives server rendering, hydration and the CSS build", async ({
  page,
}) => {
  const errors: string[] = []
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text())
  })
  page.on('pageerror', (error) => errors.push(error.message))
  await load(page)
  const button = page.locator('.badged')
  await expect(button).toHaveAccessibleName('Notices 3 new')
  await expect(button).toHaveAccessibleDescription('')
  // The button names itself first, by an id that useId gave it (R-157).
  const [id, labelledBy] = await Promise.all([
    button.getAttribute('id'),
    button.getAttribute('aria-labelledby'),
  ])
  expect(labelledBy?.split(' ')[0]).toBe(id)
  const badge = button.locator('> .sf-button__badge')
  await expect(badge).toHaveCSS('position', 'absolute')
  expect(await badge.evaluate((el) => getComputedStyle(el).boxShadow)).toMatch(
    /2px/,
  )
  const [b, c] = await Promise.all([button.boundingBox(), badge.boundingBox()])
  expect(c!.y).toBeLessThan(b!.y)
  expect(c!.x + c!.width).toBeGreaterThan(b!.x + b!.width)
  expect(errors).toEqual([])
})
