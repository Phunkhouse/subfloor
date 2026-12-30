import { writeFile } from 'node:fs/promises'
import { expect, test, type Locator, type Page } from '@playwright/test'

// File field: R-225, R-227 and R-228 in docs/SPEC.md. The browser's own input does the choosing; this proves that it
// can be reached everywhere, and that the kit's words follow it.

async function load(page: Page) {
  await page.goto('/file-field/')
  await page.waitForFunction(
    () =>
      document.documentElement.hasAttribute('data-sf-files') &&
      !!document.querySelector('[aria-label="React demo"][data-hydrated]'),
  )
}

const input = (page: Page, id: string) => page.locator(`#${id}`)
const field = (page: Page, id: string) => page.locator(`.sf-file:has(> #${id})`)
const shown = (page: Page, id: string) =>
  field(page, id).locator('.sf-file__shown')
const name = (page: Page, id: string) =>
  field(page, id).locator('.sf-file__name')
const box = async (part: Locator) => (await part.boundingBox())!
const file = (called: string, mimeType = 'application/pdf') => ({
  name: called,
  mimeType,
  buffer: Buffer.from('contents'),
})

for (const [id, choose, change, empty] of [
  ['document', 'Choose a file', 'Change the file', 'No file chosen'],
  ['react-picture', 'Choose a picture', 'Change the picture', 'No picture yet'],
] as const)
  test(`R-225: ${id}: the button's words and the name follow the chosen file`, async ({
    page,
  }) => {
    await load(page)
    const all = shown(page, id)
    await expect(all.getByText(choose, { exact: true })).toBeVisible()
    await expect(all.getByText(change, { exact: true })).toBeHidden()
    await expect(all.getByText(empty, { exact: true })).toBeVisible()
    await expect(name(page, id)).toHaveAttribute('role', 'status')

    await input(page, id).setInputFiles(file('report.pdf'))
    await expect(name(page, id)).toHaveText('report.pdf')
    await expect(all.getByText(choose, { exact: true })).toBeHidden()
    await expect(all.getByText(change, { exact: true })).toBeVisible()
    await expect(all.getByText(empty, { exact: true })).toBeHidden()

    await input(page, id).setInputFiles(file('other.pdf'))
    await expect(name(page, id)).toHaveText('other.pdf')

    await input(page, id).setInputFiles([])
    await expect(name(page, id)).toHaveText('')
    await expect(all.getByText(choose, { exact: true })).toBeVisible()
  })

test('R-225: its name has the label and the button’s words, and the hint and error describe it', async ({
  page,
}) => {
  await load(page)
  await expect(input(page, 'document')).toHaveAccessibleName(
    'Document Choose a file',
  )
  await expect(input(page, 'document')).toHaveAccessibleDescription(
    'A PDF or a photo, at most 10 MB.',
  )
  await expect(input(page, 'wrong-file')).toHaveAttribute(
    'aria-invalid',
    'true',
  )
  await expect(input(page, 'wrong-file')).toHaveAccessibleDescription(
    'This file is too big. Choose one under 10 MB.',
  )
})

test('R-225: a press anywhere on the box opens the browser’s own list', async ({
  page,
}) => {
  await load(page)
  await input(page, 'document').scrollIntoViewIfNeeded()
  const all = await box(shown(page, 'document'))
  expect(all.height).toBeGreaterThanOrEqual(44)
  // The two ends and the middle: also what a dropped file lands on.
  for (const x of [4, all.width / 2, all.width - 4]) {
    const position = { x, y: all.height / 2 }
    expect(
      await page.evaluate(
        ([left, top]) => document.elementFromPoint(left!, top!)?.id,
        [all.x + position.x, all.y + position.y],
      ),
    ).toBe('document')
    const chooser = page.waitForEvent('filechooser')
    await input(page, 'document').click({ position })
    expect((await chooser).isMultiple()).toBe(false)
  }
})

test('R-225: Space opens it, and the ring shows on the box', async ({
  page,
}) => {
  await load(page)
  await input(page, 'document').focus()
  await page.keyboard.press('Shift')
  await expect(shown(page, 'document')).toHaveCSS('outline-style', 'solid')
  const chooser = page.waitForEvent('filechooser')
  await page.keyboard.press('Space')
  await chooser
})

test('R-225: a file dropped on it is chosen', async ({
  page,
  browserName,
}, info) => {
  test.skip(
    browserName !== 'chromium' || info.project.name.startsWith('mobile'),
    'only Chromium lets a test drop a real file',
  )
  await load(page)
  await input(page, 'document').scrollIntoViewIfNeeded()
  const path = info.outputPath('dropped.pdf')
  await writeFile(path, 'contents')
  const all = await box(shown(page, 'document'))
  const at = { x: all.x + all.width - 10, y: all.y + all.height / 2 }
  const data = { items: [], files: [path], dragOperationsMask: 1 }
  const client = await page.context().newCDPSession(page)
  const drag = (type: 'dragEnter' | 'dragOver' | 'drop') =>
    client.send('Input.dispatchDragEvent', { type, ...at, data })
  await drag('dragEnter')
  await drag('dragOver')
  await expect(field(page, 'document')).toHaveAttribute('data-dragging', '')
  await drag('drop')
  await expect(name(page, 'document')).toHaveText('dropped.pdf')
  await expect(field(page, 'document')).not.toHaveAttribute('data-dragging')
})

test('R-225: it is required and sent as any file input, and a reset empties it', async ({
  page,
}) => {
  await load(page)
  await page.locator('#file-submit').click()
  await expect(page.locator('#file-sent')).toHaveText('nothing yet')

  await input(page, 'attachment').setInputFiles(file('invoice.pdf'))
  await page.locator('#file-submit').click()
  await expect(page.locator('#file-sent')).toHaveText('invoice.pdf (8 bytes)')

  await page.locator('#file-reset').click()
  await expect(name(page, 'attachment')).toHaveText('')
  await expect(
    shown(page, 'attachment').getByText('Choose a file', { exact: true }),
  ).toBeVisible()
})

test('R-225: a cancelled reset keeps the name', async ({ page }) => {
  await load(page)
  await input(page, 'attachment').setInputFiles(file('invoice.pdf'))
  await page
    .locator('#file-form')
    .evaluate((form) =>
      form.addEventListener('reset', (event) => event.preventDefault()),
    )
  await page.locator('#file-reset').click()
  await page.waitForTimeout(50)
  await expect(name(page, 'attachment')).toHaveText('invoice.pdf')
})

test('R-225: a disabled one cannot be chosen', async ({ page }) => {
  await load(page)
  await expect(input(page, 'closed-file')).toBeDisabled()
  await expect(shown(page, 'closed-file')).toHaveCSS('border-style', 'dashed')
})

test('R-225: React reports each change once, and not a reset', async ({
  page,
}) => {
  await load(page)
  const log = page.locator('#react-file-log')
  await input(page, 'react-picture').setInputFiles(file('a.png', 'image/png'))
  await expect(log).toHaveText('a.png')
  await input(page, 'react-picture').setInputFiles([])
  await expect(log).toHaveText('a.png, none')
  await input(page, 'react-picture').setInputFiles(file('b.png', 'image/png'))
  await expect(log).toHaveText('a.png, none, b.png')
  await page.locator('#react-file-reset').click()
  await expect(name(page, 'react-picture')).toHaveText('')
  await expect(log).toHaveText('a.png, none, b.png')
  await input(page, 'react-picture').setInputFiles(file('c.png', 'image/png'))
  await expect(log).toHaveText('a.png, none, b.png, c.png')
})

test('R-225: a long name wraps, and nothing is wider than a 320px screen', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 700 })
  await load(page)
  for (const id of ['document', 'own-file', 'react-picture']) {
    await input(page, id).setInputFiles(file(`${'long-name-'.repeat(12)}.pdf`))
    const all = await box(shown(page, id))
    const words = await box(name(page, id))
    expect(words.x, id).toBeGreaterThanOrEqual(all.x)
    expect(words.x + words.width, id).toBeLessThanOrEqual(
      all.x + all.width + 0.5,
    )
  }
  expect(
    await page.evaluate(
      () =>
        document.documentElement.scrollWidth -
        document.documentElement.clientWidth,
    ),
  ).toBe(0)
})

for (const id of ['document', 'react-picture'])
  test(`R-227: ${id}: where it shrinks to fit, it is as wide as its parts`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 900, height: 800 })
    await load(page)
    const measure = () =>
      field(page, id).evaluate((root) => {
        const rect = (el: Element) => el.getBoundingClientRect()
        const box = root.querySelector('.sf-file__shown')!
        const input = rect(root.querySelector('input')!)
        const all = rect(box)
        const style = getComputedStyle(box)
        const parts = [...box.children].map(rect)
        const room =
          parseFloat(style.columnGap) * (parts.length - 1) +
          2 *
            (parseFloat(style.paddingLeft) + parseFloat(style.borderLeftWidth))
        return {
          width: all.width,
          around: root.parentElement!.clientWidth,
          blank: all.width - room - parts.reduce((sum, p) => sum + p.width, 0),
          // Every part begins above the end of the first one: one line.
          oneLine: parts.every((p) => p.top < parts[0]!.bottom),
          outside: Math.max(
            Math.abs(input.left - all.left),
            Math.abs(input.top - all.top),
            Math.abs(input.right - all.right),
            Math.abs(input.bottom - all.bottom),
          ),
        }
      })
    // As it is: it fills its place.
    const full = await measure()
    expect(full.width).toBeCloseTo(full.around, 0)
    expect(full.outside).toBeLessThan(0.1)

    await field(page, id).evaluate((root) => {
      ;(root as HTMLElement).style.width = 'fit-content'
    })
    const alone = await measure()
    expect(alone.outside).toBeLessThan(0.1)

    // Short words beside the button, as the page says. It is no wider for that.
    await field(page, id)
      .locator('.sf-file__words')
      .evaluate((words) => {
        ;(words as HTMLElement).style.flexBasis = 'auto'
      })
    const empty = await measure()
    expect(empty.width).toBeLessThan(full.width)
    expect(empty.width).toBeCloseTo(alone.width, 0)
    expect(Math.abs(empty.blank)).toBeLessThan(0.5)
    expect(empty.oneLine).toBe(true)
    expect(empty.outside).toBeLessThan(0.1)

    // A file's name is one of its parts too.
    await input(page, id).setInputFiles(file('a.pdf'))
    await expect(name(page, id)).toHaveText('a.pdf')
    const named = await measure()
    expect(Math.abs(named.blank)).toBeLessThan(0.5)
    expect(named.oneLine).toBe(true)
    expect(named.outside).toBeLessThan(0.1)
  })

for (const [id, choose, change, called] of [
  ['own-file', 'Upload the form', 'Upload another form', 'Order form'],
  [
    'react-picture',
    'Choose a picture',
    'Change the picture',
    'Account picture',
  ],
] as const)
  test(`R-228: ${id}: an icon in the button, as in a Button, stays when its words change`, async ({
    page,
  }) => {
    await load(page)
    const button = shown(page, id).locator('.sf-button')
    const icon = button.locator('.sf-file__icon')
    // A drawing with words of its own is still not read out.
    await icon.locator('svg').evaluate((svg) => {
      const title = document.createElementNS(svg.namespaceURI!, 'title')
      title.textContent = 'Arrow'
      svg.prepend(title)
    })
    for (const [words, files] of [
      [choose, []],
      [change, [file('a.pdf')]],
    ] as const) {
      await input(page, id).setInputFiles([...files])
      await expect(button.getByText(words, { exact: true })).toBeVisible()
      await expect(icon).toBeVisible()
      await expect(input(page, id)).toHaveAccessibleName(`${called} ${words}`)
      const [drawn, text] = await Promise.all([
        box(icon),
        box(button.getByText(words, { exact: true })),
      ])
      // Before the words, by the button's own gap.
      expect(text.x - drawn.x - drawn.width).toBeCloseTo(8, 0)
    }

    // Beside a plain Button with the same icon and words: the same height, the icon as high.
    const [here, there] = await button.evaluate((label) => {
      const plain = document.createElement('button')
      plain.className = 'sf-button'
      plain.innerHTML = '<span class="sf-button__label"></span>'
      const words = label.querySelector('.sf-file__change')!.textContent!
      plain.firstElementChild!.append(
        label.querySelector('svg')!.cloneNode(true),
        ` ${words}`,
      )
      label.after(plain)
      return [label, plain].map((el) => {
        const all = el.getBoundingClientRect()
        const svg = el.querySelector('svg')!.getBoundingClientRect()
        return { height: all.height, top: svg.top - all.top }
      })
    })
    expect(here!.height).toBeCloseTo(there!.height, 1)
    expect(Math.abs(here!.top - there!.top)).toBeLessThan(0.1)
  })

test('R-228: the markup of 1.3.0, with the words in two labels, still works', async ({
  page,
}) => {
  await load(page)
  const button = shown(page, 'document').locator('.sf-button')
  await button.evaluate((label) => {
    label.innerHTML =
      '<span class="sf-button__label sf-file__choose">Pick</span>' +
      '<span class="sf-button__label sf-file__change">Swap</span>'
  })
  await expect(button.getByText('Pick')).toBeVisible()
  await expect(button.getByText('Swap')).toBeHidden()
  await input(page, 'document').setInputFiles(file('a.pdf'))
  await expect(button.getByText('Pick')).toBeHidden()
  await expect(button.getByText('Swap')).toBeVisible()
})

test('R-225: right to left, the button is at the right', async ({ page }) => {
  await load(page)
  await page.evaluate(() => (document.documentElement.dir = 'rtl'))
  const all = await box(shown(page, 'document'))
  const button = await box(shown(page, 'document').locator('.sf-button'))
  const words = await box(shown(page, 'document').locator('.sf-file__words'))
  expect(all.x + all.width - (button.x + button.width)).toBeCloseTo(5, 0)
  expect(words.x + words.width).toBeLessThanOrEqual(button.x)
})

test('R-225: its button and box follow the tokens', async ({ page }) => {
  await load(page)
  const button = shown(page, 'own-file').locator('.sf-button')
  await expect(button).toHaveCSS('background-color', 'rgb(30, 58, 95)')
  await expect(shown(page, 'own-file')).toHaveCSS(
    'border-top-color',
    'rgba(0, 0, 0, 0)',
  )
  // The name under the button, both in the middle.
  const above = await box(button)
  const words = await box(shown(page, 'own-file').locator('.sf-file__words'))
  expect(words.y).toBeGreaterThanOrEqual(above.y + above.height)
  expect(words.x + words.width / 2).toBeCloseTo(above.x + above.width / 2, 0)
})

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false })

  test('R-225: the browser’s own field is there, as tall as with the script', async ({
    page,
  }) => {
    await page.goto('/file-field/')
    const control = input(page, 'document')
    await expect(control).toHaveCSS('opacity', '1')
    await expect(shown(page, 'document')).toBeHidden()
    // A touch target, the padding and the border.
    expect((await box(control)).height).toBe(54)
    await control.setInputFiles(file('report.pdf'))
    expect(
      await control.evaluate((el) => (el as HTMLInputElement).files![0]!.name),
    ).toBe('report.pdf')
  })
})
