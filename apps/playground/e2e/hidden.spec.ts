import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { expect, test } from '@playwright/test'

// R-134: a component whose root sets a display takes no space with `hidden`, as the browser's own
// elements do; `hidden="until-found"` keeps its display. The roots come from the kit's CSS, so a new
// component is checked too.

const styles = '../../packages/core/src/styles'

/** Every `.sf-x` root that a rule of its own gives a display other than `none`. */
const roots = readdirSync(styles)
  .filter((file) => file.endsWith('.css'))
  .flatMap((file) => {
    const css = readFileSync(join(styles, file), 'utf8').replace(
      /\/\*[\s\S]*?\*\//g,
      '',
    )
    const found: string[] = []
    for (const [, selectors, body] of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
      const display = /(?:^|[;\s])display:\s*([^;]+)/.exec(body!)?.[1]?.trim()
      if (!display || display === 'none') continue
      for (const selector of selectors!.split(',').map((s) => s.trim()))
        if (/^\.sf-[a-z-]+$/.test(selector)) found.push(selector.slice(1))
    }
    return found
  })

test('the roots are found', () => {
  expect(roots).toEqual(
    expect.arrayContaining([
      'sf-banner',
      'sf-tag',
      'sf-empty-state',
      'sf-button',
    ]),
  )
  expect(roots.length).toBeGreaterThanOrEqual(18)
})

test('every root with a display of its own takes no space with hidden', async ({
  page,
}) => {
  await page.goto('/test/hidden/')
  const results = await page.evaluate((classes) => {
    const sandbox = document.querySelector('#hidden-sandbox')!
    return classes.map((name) => {
      const el = document.createElement('div')
      el.className = name
      el.textContent = 'Shown'
      sandbox.append(el)
      const shown = getComputedStyle(el).display
      el.hidden = true
      const hidden = getComputedStyle(el).display
      const box = el.getBoundingClientRect()
      el.setAttribute('hidden', 'until-found')
      const untilFound = getComputedStyle(el).display
      el.remove()
      return { name, shown, hidden, size: box.width + box.height, untilFound }
    })
  }, roots)
  for (const { name, shown, hidden, size, untilFound } of results) {
    // Its own display applies, so the page has the kit's CSS.
    expect(shown, name).not.toBe('none')
    expect(hidden, name).toBe('none')
    expect(size, name).toBe(0)
    expect(untilFound, name).toBe(shown)
  }
})

test('a banner, a tag, an empty state and a button with hidden are not seen', async ({
  page,
}) => {
  await page.goto('/test/hidden/')
  for (const id of ['banner', 'tag', 'empty', 'button']) {
    const el = page.locator(`#hidden-${id}`)
    await expect(el).toBeAttached()
    await expect(el).toBeHidden()
  }
  await expect(page.locator('#hidden-cases')).toHaveJSProperty(
    'offsetHeight',
    0,
  )
})
