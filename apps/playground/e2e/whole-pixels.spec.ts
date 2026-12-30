import { expect, test } from '@playwright/test'

/** R-198: components are a whole number of pixels high, so what follows them stays on whole pixels. */

const PAGES = [
  'banner',
  'button',
  'calendar',
  'choices',
  'date-field',
  'disclosure',
  'empty-state',
  'file-field',
  'form-fields',
  'number-field',
  'popover',
  'segmented',
  'tag',
  'theme-menu',
  'time-field',
]

for (const name of PAGES) {
  test(`R-198: whole heights on /${name}`, async ({ page }) => {
    const response = await page.goto(`${name}/`)
    expect(response!.ok()).toBe(true)
    await page.evaluate(() => document.fonts.ready)
    const found = await page.evaluate(async () => {
      // Pictures keep their proportions; a skeleton copies the text it stands for; trimmed words and
      // a button's label are inside a part whose own height is whole.
      const picture = '.sf-choice__media, .sf-empty-state__art, .sf-skeleton'
      const inside =
        '.sf-menu__label, .sf-select__words, .sf-button__label, .sf-button__busy'
      // These turn, and a turning box measures larger.
      const turns = '.sf-caret, .sf-button__spinner, .sf-disclosure__marker'
      const off = new Set<string>()
      let seen = 0
      const scan = (root: ParentNode) => {
        for (const el of root.querySelectorAll('[class*="sf-"]')) {
          const group = el.closest('.sf-choice-group') ?? el
          if (
            el.matches(inside) ||
            el.matches(turns) ||
            // The page's own list: its bullets make Firefox's lines taller on Linux.
            el.closest('.sf-disclosure')?.querySelector('li') ||
            el.closest(picture) ||
            group.querySelector(picture) ||
            getComputedStyle(el).display === 'inline'
          )
            continue
          let { height } = el.getBoundingClientRect()
          // Without its edges, whose 1.5px is 1.33px on a 3x phone.
          if (el.matches('.sf-empty-state')) {
            const style = getComputedStyle(el)
            height -=
              parseFloat(style.borderTopWidth) +
              parseFloat(style.borderBottomWidth)
          }
          if (!height) continue
          seen += 1
          if (Math.abs(height - Math.round(height)) > 0.03)
            off.add(`${el.getAttribute('class')}: ${height}`)
        }
      }
      scan(document)
      for (const el of document.querySelectorAll<HTMLElement>('.sf-popover')) {
        el.showPopover()
        await Promise.all(el.getAnimations().map((a) => a.finished))
        scan(el.parentElement!)
        el.hidePopover()
      }
      return { off: [...off], seen }
    })
    expect(found.seen).toBeGreaterThan(0)
    expect(found.off).toEqual([])
  })
}

test('R-198: text keeps the proportion of the line height around it, to half a pixel', async ({
  page,
}) => {
  for (const [url, classes] of [
    ['form-fields/', ['sf-field__label', 'sf-field__hint']],
    ['banner/', ['sf-note']],
  ] as const) {
    await page.goto(url)
    const lines = await page.evaluate(
      (classes) =>
        classes.flatMap((name) =>
          [1.4, 1.45, 1.55, 1.7].flatMap((lineHeight) =>
            [14, 16, 18].map((size) => {
              const box = document.createElement('div')
              box.style.cssText = `font-size: ${size}px; line-height: ${lineHeight}`
              box.innerHTML = `<p class="${name}" style="margin: 0">Words</p>`
              document.body.append(box)
              const words = box.querySelector('p')!
              const { height } = words.getBoundingClientRect()
              const was =
                lineHeight * parseFloat(getComputedStyle(words).fontSize)
              box.remove()
              return { name, lineHeight, size, height, was }
            }),
          ),
        ),
      classes,
    )
    for (const line of lines) {
      const about = JSON.stringify(line)
      expect(
        Math.abs(line.height - Math.round(line.height)),
        about,
      ).toBeLessThan(0.03)
      expect(Math.abs(line.height - line.was), about).toBeLessThan(0.55)
    }
  }
})
