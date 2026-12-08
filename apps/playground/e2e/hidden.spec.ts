import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { expect, test } from '@playwright/test'

// R-134: a component whose root sets a display takes no space with `hidden`, as the browser's own
// elements do; `hidden="until-found"` keeps its display. The roots come from the kit's CSS, so a new
// component is checked too.

const styles = '../../packages/core/src/styles'

/** Splits a selector list at its top-level commas, not those inside `:is()` or `:has()`. */
function split(list: string) {
  const parts: string[] = []
  let depth = 0
  let part = ''
  for (const char of list) {
    if (char === '(') depth++
    if (char === ')') depth--
    if (char === ',' && depth === 0) {
      parts.push(part.trim())
      part = ''
    } else part += char
  }
  return [...parts, part.trim()]
}

/** Every selector in the kit's CSS whose rule sets a display other than `none`. */
const displayed = readdirSync(styles)
  .filter((file) => file.endsWith('.css'))
  .flatMap((file) => {
    const css = readFileSync(join(styles, file), 'utf8').replace(
      /\/\*[\s\S]*?\*\//g,
      '',
    )
    const found: string[] = []
    for (const [, selectors, body] of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
      const display = /(?:^|[;\s])display:\s*([^;]+)/.exec(body!)?.[1]?.trim()
      if (display && display !== 'none') found.push(...split(selectors!))
    }
    return found
  })

/** The roots: `.sf-x` alone. */
const roots = displayed
  .filter((selector) => /^\.sf-[a-z-]+$/.test(selector))
  .map((selector) => selector.slice(1))

/**
 * A display on the root itself with more weight than `.sf-x`, such as `.sf-x[data-a][data-b]` or
 * `.sf-x:has(…)`: it could outweigh the hidden rule, which the sandbox test below would not see.
 * Parts (`.sf-x__part`, `.sf-x > …`) and pseudo-elements are not the root.
 */
const weightier = displayed.filter((selector) => {
  const outside = selector.replace(/\([^()]*(\([^()]*\))*[^()]*\)/g, '()')
  return /^\.sf-[a-z-]+[[:]/.test(outside) && !/[\s>+~]|::/.test(outside)
})

test('the roots are found', () => {
  expect(roots).toEqual(
    expect.arrayContaining([
      'sf-banner',
      'sf-tag',
      'sf-empty-state',
      'sf-disclosure',
      'sf-button',
    ]),
  )
  expect(roots.length).toBeGreaterThanOrEqual(18)
})

test('no root gets its display from a weightier rule the hidden rule could lose to', () => {
  // A dialog and a menu show only while open and are never given `hidden`.
  expect(weightier.sort()).toEqual([
    '.sf-dialog[open]',
    '.sf-menu:popover-open',
  ])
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

test('a banner, a tag, an empty state, a disclosure and a button with hidden are not seen', async ({
  page,
}) => {
  await page.goto('/test/hidden/')
  for (const id of ['banner', 'tag', 'empty', 'disclosure', 'button']) {
    const el = page.locator(`#hidden-${id}`)
    await expect(el).toBeAttached()
    await expect(el).toBeHidden()
  }
  await expect(page.locator('#hidden-cases')).toHaveJSProperty(
    'offsetHeight',
    0,
  )
})
