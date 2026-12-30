import { expect, test, type Locator, type Page } from '@playwright/test'
import { CENTRED, wordsOffIcon } from './ink'

// R-219 (SUB-137): a decorative picture on an item of Astro's Menu, before its words or at the
// row's end, with or without a description. Found in Eucal, whose language menu shows flags.

async function open(page: Page, id: string) {
  const menu = page.locator(`#${id}`)
  await expect(menu).toHaveAttribute('data-state', 'closed')
  await page.locator(`#${id}-trigger`).click()
  await expect(menu).toHaveAttribute('data-state', 'open')
  // Still: while it slides in, two parts measured one after the other do not match.
  await menu.evaluate((element) =>
    Promise.all(element.getAnimations().map((animation) => animation.finished)),
  )
  return menu
}

const box = async (part: Locator) => (await part.boundingBox())!

/** The middle of a box, from the top. */
const middle = ({ y, height }: { y: number; height: number }) => y + height / 2

test.beforeEach(async ({ page }) => {
  await page.goto('/popover/')
})

test('R-219: it stands before the words, which alone name the item', async ({
  page,
}) => {
  const menu = await open(page, 'country-menu')
  const item = menu.getByRole('menuitem', { name: 'Czechia', exact: true })
  await expect(item).toHaveCount(1)
  // Decorative: no picture is left for screen readers.
  await expect(menu.getByRole('img')).toHaveCount(0)

  const picture = await box(item.locator('.sf-menu__image'))
  const words = await box(item.locator('.sf-menu__label'))
  expect(picture.width).toBeCloseTo(20, 1)
  expect(picture.height).toBeCloseTo(20, 1)
  expect(picture.x + picture.width).toBeLessThan(words.x)
  expect((await box(item)).height).toBeCloseTo(44, 1)

  // Without a picture, the markup is as before.
  const plain = menu.getByRole('menuitem', { name: 'Elsewhere' })
  await expect(plain.locator('.sf-menu__image, .sf-menu__label')).toHaveCount(0)
})

test('R-219: typeahead and the value are the words', async ({ page }) => {
  const trigger = page.locator('#country-menu-trigger')
  const menu = page.locator('#country-menu')
  await expect(menu).toHaveAttribute('data-state', 'closed')
  await trigger.focus()
  await page.keyboard.press('Enter')
  await expect(menu).toHaveAttribute('data-state', 'open')
  const germany = menu.getByRole('menuitem', { name: 'Germany', exact: true })
  await expect(menu.getByRole('menuitem').first()).toBeFocused()
  await page.keyboard.press('g')
  await expect(germany).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(menu).toBeHidden()
  await expect(page.locator('#country-log')).toHaveText('Germany')
})

for (const dir of ['ltr', 'rtl'])
  test(`R-219: at the end it stands at the row's end, beside both lines (${dir})`, async ({
    page,
  }) => {
    await page.locator('#language-menu').evaluate((element, dir) => {
      element.setAttribute('dir', dir)
    }, dir)
    const menu = await open(page, 'language-menu')
    const item = menu.getByRole('menuitem', { name: 'CS', exact: true })
    await expect(item).toHaveCount(1)
    await expect(item).toHaveAccessibleDescription('Čeština')

    const row = await box(item)
    const picture = await box(item.locator('.sf-menu__image'))
    const words = await box(item.locator('.sf-menu__label'))
    const line = await box(item.locator('.sf-menu__description'))
    // The row's own padding, and nothing else, is after it.
    const after =
      dir === 'ltr'
        ? row.x + row.width - picture.x - picture.width
        : picture.x - row.x
    expect(Math.abs(after - 12)).toBeLessThan(1)
    // The words start at the other end, with no empty column before them.
    const before =
      dir === 'ltr'
        ? words.x - row.x
        : row.x + row.width - words.x - words.width
    expect(Math.abs(before - 12)).toBeLessThan(1)
    expect(line.y).toBeGreaterThanOrEqual(words.y + words.height - 1)
    expect(Math.abs(middle(picture) - middle(row))).toBeLessThan(1)
  })

test('R-219: at the end without a description, the pictures line up', async ({
  page,
}) => {
  await page.locator('#country-menu').evaluate((menu) => {
    for (const picture of menu.querySelectorAll<HTMLElement>(
      '.sf-menu__image',
    )) {
      picture.dataset.at = 'end'
      picture.parentElement!.append(picture)
    }
  })
  const menu = await open(page, 'country-menu')
  for (const name of ['Czechia', 'Germany']) {
    const item = menu.getByRole('menuitem', { name, exact: true })
    const row = await box(item)
    const picture = await box(item.locator('.sf-menu__image'))
    expect(
      Math.abs(row.x + row.width - picture.x - picture.width - 12),
    ).toBeLessThan(1)
  }
})

for (const id of ['country-menu', 'language-menu'])
  test(`R-219: on a radio item the check mark comes after a picture at the end (${id})`, async ({
    page,
  }) => {
    // As in plain HTML: Astro's Menu renders no radio items. Wider than its words need.
    await page.locator(`#${id}`).evaluate((menu) => {
      menu.style.minWidth = '15rem'
      for (const item of menu.querySelectorAll('.sf-menu__item')) {
        item.setAttribute('role', 'menuitemradio')
        item.setAttribute('aria-checked', 'true')
        const picture = item.querySelector<HTMLElement>('.sf-menu__image')
        if (!picture) continue
        picture.dataset.at = 'end'
        item.append(picture)
      }
    })
    const menu = await open(page, id)
    const rooms = await menu
      .locator('.sf-menu__item:has(.sf-menu__image)')
      .evaluateAll((items) =>
        items.map((item) => {
          const mark = getComputedStyle(item, '::before')
          return {
            after:
              item.getBoundingClientRect().right -
              item.querySelector('img')!.getBoundingClientRect().right,
            // The row's padding and the mark's own box with its margin at the end.
            mark:
              12 + parseFloat(mark.width) + parseFloat(mark.marginInlineEnd),
          }
        }),
      )
    expect(rooms).toHaveLength(2)
    for (const { after, mark } of rooms) {
      // Room for the mark, so it is not on the picture, and little more, so it is at the end.
      expect(after).toBeGreaterThan(mark)
      expect(after).toBeLessThan(mark + 20)
      expect(Math.abs(after - rooms[0]!.after)).toBeLessThan(0.1)
    }
  })

test('R-219: its room is there when it cannot load, and a token sets its size', async ({
  page,
}) => {
  await page.locator('#country-menu').evaluate((menu) => {
    menu.style.setProperty('--sf-menu-image-size', '32px')
    menu.querySelector('img')!.src = 'data:image/png;base64,broken'
  })
  const menu = await open(page, 'country-menu')
  for (const picture of await menu.locator('.sf-menu__image').all()) {
    const { width, height } = await box(picture)
    expect(width).toBeCloseTo(32, 1)
    expect(height).toBeCloseTo(32, 1)
  }
})

test('R-219: the words are centred on it, by their capital letters', async ({
  page,
}) => {
  const menu = await open(page, 'country-menu')
  test.skip(
    !(await page.evaluate(() =>
      CSS.supports('text-box', 'trim-both cap alphabetic'),
    )),
    'no text-box in this browser',
  )
  // Not the first item, which has focus: a plain row. By its place, as the check changes its words.
  // A plain square, whose middle is where it seems to be.
  const item = menu.getByRole('menuitem').nth(1)
  await item.locator('img').evaluate(async (image: HTMLImageElement) => {
    image.src = `data:image/svg+xml,${encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M4 4h16v16H4z"/></svg>',
    )}`
    await image.decode()
  })
  const off = await wordsOffIcon(item, '.sf-menu__label', '.sf-menu__image')
  expect(Math.abs(off)).toBeLessThan(CENTRED)
})
