import { mkdtemp, readFile, rm } from 'node:fs/promises'
import { stripTypeScriptTypes } from 'node:module'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { expect, test, type Page } from '@playwright/test'
import { eject } from '../../../packages/core/bin/eject.mjs'

// R-205: an ejected Astro component beside the installed one. Each component's own page script, from
// the package and from the copy, runs on one page with an element of each, through Astro's page
// changes. The page is made here, from the sources, as no project of ours has a copy.

const root = resolve(import.meta.dirname, '../../..')
const core = join(root, 'packages/core/src')
const astroDir = join(root, 'packages/astro')
const SITE = 'https://beside.test'

type Who = 'installed' | 'ejected'

interface Case {
  /** The `subfloor eject` name. */
  component: string
  /** The Astro file with the page script and the attribute. */
  script: string
  /** Its markup, with that attribute (`hook`) and ids from `id`. */
  html: (hook: string, id: string) => string
  /** Uses the one with `id`; returns what must have happened, and to it alone. */
  use: (page: Page, id: string) => Promise<string[]>
}

const items = (role: string) =>
  ['light', 'dark', 'system']
    .map(
      (value) =>
        `<button type="button" role="${role}" tabindex="-1" data-value="${value}">${value}</button>`,
    )
    .join('')

/** Opens a menu, goes one item down from the first and chooses it. */
const useMenu = async (page: Page, id: string) => {
  await page.locator(`#${id}-button`).click()
  const all = page.locator(`#${id} button`)
  // A theme menu opens at the choice, perhaps the other menu's.
  await expect(all.and(page.locator(':focus'))).toHaveCount(1)
  await page.keyboard.press('Home')
  await expect(all.nth(0)).toBeFocused()
  await page.keyboard.press('ArrowDown')
  await expect(all.nth(1)).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.locator(`#${id}`)).toHaveAttribute('data-state', 'closed')
  return [
    `sf:open-change ${id} true`,
    `sf:select ${id} dark`,
    `sf:open-change ${id} false`,
  ]
}

const useDialog = async (page: Page, id: string) => {
  await page.locator(`#${id}-button`).click()
  await expect(page.locator(`#${id}`)).toHaveAttribute('data-state', 'open')
  await page.locator(`#${id}-close`).click()
  await expect(page.locator(`#${id}`)).toHaveAttribute('data-state', 'closed')
  // The page can be used again.
  await expect(page.locator('html')).not.toHaveAttribute('data-sf-scroll-lock')
  return [`sf:open-change ${id} true`, `sf:open-change ${id} false`]
}

/** Its parts are there once, and its button opens its own picker (a sheet on a phone). */
const usePicker = (block: string) => async (page: Page, id: string) => {
  const field = page.locator(`#${id}`)
  await expect(field.locator(`.${block}__text`)).toHaveCount(1)
  const open = field.locator(':popover-open, dialog[open]')
  await field.locator(`.${block}__button`).click()
  await expect(open).toHaveCount(1)
  await expect(page.locator(':popover-open, dialog[open]')).toHaveCount(1)
  await page.keyboard.press('Escape')
  await expect(page.locator(':popover-open, dialog[open]')).toHaveCount(0)
  return ['sf:open-change * true', 'sf:open-change * false']
}

const dialogHtml = (hook: string, id: string) =>
  `<button type="button" id="${id}-button" commandfor="${id}" command="show-modal">Open</button>
  <dialog class="sf-dialog" id="${id}" ${hook}=""><button type="button" id="${id}-close" commandfor="${id}" command="close">Close</button></dialog>`
const popoverHtml = (hook: string, id: string, inner: string) =>
  `<button type="button" id="${id}-button" popovertarget="${id}">Open</button>
  <div popover id="${id}" ${hook}="">${inner}</div>`

const CASES: Case[] = [
  {
    component: 'dialog',
    script: 'Dialog',
    html: dialogHtml,
    use: useDialog,
  },
  {
    component: 'mobile-nav',
    script: 'MobileNav',
    html: dialogHtml,
    use: useDialog,
  },
  {
    component: 'popover',
    script: 'Popover',
    html: (hook, id) => popoverHtml(hook, id, 'Words'),
    use: async (page, id) => {
      const panel = page.locator(`#${id}`)
      await page.locator(`#${id}-button`).click()
      await expect(panel).toHaveAttribute('data-state', 'open')
      await page.keyboard.press('Escape')
      await expect(panel).toHaveAttribute('data-state', 'closed')
      return [`sf:open-change ${id} true`, `sf:open-change ${id} false`]
    },
  },
  {
    component: 'menu',
    script: 'Menu',
    html: (hook, id) => popoverHtml(hook, id, items('menuitem')),
    use: useMenu,
  },
  {
    component: 'theme-menu',
    script: 'ThemeMenu',
    html: (hook, id) => popoverHtml(hook, id, items('menuitemradio')),
    use: useMenu,
  },
  {
    component: 'date-field',
    script: 'DateField',
    html: (hook, id) =>
      `<div class="sf-date" id="${id}" ${hook}=""><input type="date" aria-label="Day" value="2026-12-10"></div>`,
    use: usePicker('sf-date'),
  },
  {
    component: 'time-field',
    script: 'TimeField',
    html: (hook, id) =>
      `<div class="sf-time" id="${id}" ${hook}=""><input type="time" aria-label="Time" value="10:00"></div>`,
    use: usePicker('sf-time'),
  },
  {
    component: 'calendar',
    script: 'Calendar',
    html: (hook, id) =>
      `<div id="${id}" ${hook}=""><input type="date" aria-label="Day" value="2026-12-10"></div>`,
    use: async (page, id) => {
      const calendar = page.locator(`#${id}`)
      await expect(calendar.locator('.sf-calendar__grid')).toHaveCount(1)
      await calendar.locator('[data-day="2026-12-15"]').click()
      await expect(calendar.locator('input')).toHaveValue('2026-12-15')
      return ['input * 2026-12-15', 'change * 2026-12-15']
    },
  },
  {
    component: 'number-field',
    script: 'NumberField',
    html: (hook, id) =>
      `<div class="sf-number" ${hook}=""><button type="button" id="${id}-up" data-step="up">+</button><input id="${id}" aria-label="Number" value="2" data-min="0" data-max="20" data-step="1"></div>`,
    use: async (page, id) => {
      await page.locator(`#${id}`).press('ArrowUp')
      await expect(page.locator(`#${id}`)).toHaveValue('3')
      return [`input ${id} 3`, `change ${id} 3`]
    },
  },
  {
    component: 'file-field',
    script: 'FileField',
    html: (hook, id) =>
      `<div class="sf-file" ${hook}=""><input type="file" id="${id}" aria-label="File"><span class="sf-file__name" id="${id}-name"></span></div>`,
    use: async (page, id) => {
      await page.locator(`#${id}`).setInputFiles({
        name: `${id}.txt`,
        mimeType: 'text/plain',
        buffer: Buffer.from('contents'),
      })
      await expect(page.locator(`#${id}-name`)).toHaveText(`${id}.txt`)
      const value = `C:\\fakepath\\${id}.txt`
      return [`input ${id} ${value}`, `change ${id} ${value}`]
    },
  },
  {
    component: 'text-field',
    script: 'ClearButton',
    html: (_, id) =>
      `<div><input id="${id}" aria-label="Search" value="words"><button type="button" class="sf-field__clear" id="${id}-clear">Clear</button></div>`,
    use: async (page, id) => {
      await page.locator(`#${id}-clear`).click()
      await expect(page.locator(`#${id}`)).toHaveValue('')
      return [`input ${id} `, `change ${id} `]
    },
  },
  {
    component: 'snackbar',
    script: 'Snackbar',
    html: (hook, id) =>
      `<div class="sf-snackbar" id="${id}" ${hook}="" data-tone="problem" role="status"><span class="sf-snackbar__message">Words</span><button type="button" class="sf-snackbar__close" id="${id}-close" aria-label="Close">×</button></div>`,
    use: async (page, id) => {
      // By script: without the CSS, the snackbars lie on top of each other.
      await page
        .locator(`#${id}-close`)
        .evaluate((button: HTMLElement) => button.click())
      await expect(page.locator(`#${id}`)).toHaveCount(0)
      return [`sf:snackbar-close ${id}`]
    },
  },
]

let cwd = ''
test.beforeAll(async () => {
  cwd = await mkdtemp(join(tmpdir(), 'subfloor-beside-'))
  for (const { component } of CASES)
    await eject({
      component,
      adapter: 'astro',
      out: 'ui',
      cwd,
      adapterDir: astroDir,
    })
})
test.afterAll(() => rm(cwd, { recursive: true, force: true }))

/** The page script of an Astro file, and the attribute that its markup has for it. */
async function parts(file: string) {
  const astro = await readFile(file, 'utf8')
  return {
    script: /<script>([\s\S]*)<\/script>/.exec(astro)![1]!,
    hook: /(data-sf-[\w-]+)=""/.exec(astro)?.[1] ?? '',
  }
}

async function open(
  page: Page,
  one: Case,
  names: readonly Who[],
  shown = names,
) {
  const files = {
    installed: join(astroDir, `src/${one.script}.astro`),
    ejected: join(cwd, 'ui', one.component, `${one.script}.astro`),
  }
  const sources = {
    installed: await parts(files.installed),
    ejected: await parts(files.ejected),
  }
  const elements = shown
    .map((name) => one.html(sources[name].hook, name))
    .join('')
  await page.route(`${SITE}/**`, async (route) => {
    const path = new URL(route.request().url()).pathname
    if (path === '/')
      return route.fulfill({
        contentType: 'text/html',
        body: `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Beside</title><body><main>${elements}</main></body></html>`,
      })
    const [, who, module] = path.split('/') as [string, Who, string]
    const folder =
      who === 'ejected'
        ? join(cwd, 'ui', one.component)
        : module === 'release'
          ? join(astroDir, 'src')
          : core
    const source =
      module === 'page'
        ? sources[who].script.replace("'@subfloor/core'", "'./ui'")
        : await readFile(join(folder, `${module}.ts`), 'utf8')
    return route.fulfill({
      contentType: 'text/javascript',
      body: stripTypeScriptTypes(source),
    })
  })
  await page.goto(SITE)
  await page.evaluate(() => {
    const log: string[] = ((window as unknown as { log: string[] }).log = [])
    for (const type of [
      'sf:open-change',
      'sf:select',
      'sf:snackbar-close',
      'input',
      'change',
    ])
      document.addEventListener(
        type,
        (event) => {
          const target = event.target as HTMLInputElement
          const { detail } = event as CustomEvent
          // A part that the script made has an id of its own: `*`.
          const id = /^(installed|ejected)$/.test(target.id) ? target.id : '*'
          log.push(
            [
              type,
              id,
              ...(type === 'sf:open-change' ? [detail.open] : []),
              ...(type === 'sf:select' ? [detail.value] : []),
              ...(type === 'input' || type === 'change' ? [target.value] : []),
            ].join(' '),
          )
        },
        true,
      )
  })
  for (const name of names)
    await page.evaluate((url) => import(url), `/${name}/page`)
  return {
    elements,
    log: () =>
      page.evaluate(() => [...(window as unknown as { log: string[] }).log]),
    clear: () =>
      page.evaluate(() => {
        ;(window as unknown as { log: string[] }).log.length = 0
      }),
  }
}

/** Ids that more than one element has. */
const repeatedIds = (page: Page) =>
  page.evaluate(() => {
    const ids = [...document.querySelectorAll('[id]')].map(({ id }) => id)
    return ids.filter((id, i) => ids.indexOf(id) !== i)
  })

for (const one of CASES) {
  test.describe(one.component, () => {
    for (const names of [
      ['installed', 'ejected'],
      ['ejected', 'installed'],
    ] as const)
      test(`${names.join(', then ')}: each acts once, on its own`, async ({
        page,
      }) => {
        const { elements, log, clear } = await open(page, one, names)
        // The first page, and after two page changes.
        for (let visit = 0; visit < 3; visit++) {
          if (visit > 0) {
            await page.evaluate((html) => {
              document.dispatchEvent(new Event('astro:before-swap'))
              document.querySelector('main')!.innerHTML = html
              document.dispatchEvent(new Event('astro:page-load'))
            }, elements)
          }
          for (const name of names) {
            await clear()
            const expected = await one.use(page, name)
            expect(await log()).toEqual(expected)
          }
          expect(await repeatedIds(page)).toEqual([])
        }
      })

    if (one.component !== 'text-field')
      for (const [script, other] of [
        ['installed', 'ejected'],
        ['ejected', 'installed'],
      ] as const)
        test(`the ${script} script leaves the ${other} one alone`, async ({
          page,
        }) => {
          const { elements } = await open(page, one, [script], [other])
          await page.evaluate(() =>
            document.dispatchEvent(new Event('astro:page-load')),
          )
          const same = await page.evaluate((html) => {
            const box = document.createElement('main')
            box.innerHTML = html
            return document.querySelector('main')!.isEqualNode(box)
          }, elements)
          expect(same).toBe(true)
        })
  })
}
