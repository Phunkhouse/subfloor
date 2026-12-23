import { mkdtemp, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { basename, join } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
// @ts-expect-error: plain JavaScript CLI module without types
import { COMPONENTS, eject } from '../bin/eject.mjs'

interface Parts {
  hook?: string
}

const reactDir = join(import.meta.dirname, '../../react')
let cwd = ''

afterEach(async () => {
  if (cwd) await rm(cwd, { recursive: true, force: true })
})

describe('eject', () => {
  it('copies the dialog behaviour and CSS into src/subfloor/dialog by default', async () => {
    cwd = await mkdtemp(join(tmpdir(), 'subfloor-eject-'))
    const written: string[] = await eject({ component: 'modal', cwd })
    expect(written.sort()).toEqual(
      [
        'src/subfloor/dialog/dialog-core.ts',
        'src/subfloor/dialog/dialog.css',
        'src/subfloor/dialog/input-modality.ts',
        'src/subfloor/dialog/keyboard-room.ts',
        'src/subfloor/dialog/modal-order.ts',
        'src/subfloor/dialog/opener.ts',
        'src/subfloor/dialog/scroll-lock.ts',
        'src/subfloor/dialog/sheet-swipe.ts',
        'src/subfloor/dialog/transitions.ts',
      ].map((f) => join(...f.split('/'))),
    )
  })

  it("points the adapter's import of @subfloor/core at the copied behaviour", async () => {
    cwd = await mkdtemp(join(tmpdir(), 'subfloor-eject-'))
    await eject({
      component: 'sidepanel',
      adapter: 'react',
      out: 'ui',
      cwd,
      adapterDir: reactDir,
    })
    const copied = await readFile(
      join(cwd, 'ui', 'dialog', 'Dialog.tsx'),
      'utf8',
    )
    expect(copied).toContain("from './dialog-core'")
    expect(copied).not.toMatch(/from '@subfloor\/core'/)
  })

  it('copies the mobile nav with the dialog under it, each adapter file importing its own module', async () => {
    cwd = await mkdtemp(join(tmpdir(), 'subfloor-eject-'))
    const written: string[] = await eject({
      component: 'mobile-nav',
      adapter: 'react',
      cwd,
      adapterDir: reactDir,
    })
    const dir = join(cwd, 'src', 'subfloor', 'mobile-nav')
    expect(written.map((f) => f.split(/[\\/]/).at(-1)).sort()).toEqual([
      'Dialog.tsx',
      'MobileNav.tsx',
      'caret.css',
      'dialog-core.ts',
      'dialog.css',
      'focus-clearance.ts',
      'given.ts',
      'input-modality.ts',
      'keyboard-room.ts',
      'mobile-nav.css',
      'mobile-nav.ts',
      'modal-order.ts',
      'opener.ts',
      'page.css',
      'scroll-lock.ts',
      'sheet-swipe.ts',
      'transitions.ts',
    ])
    const nav = await readFile(join(dir, 'MobileNav.tsx'), 'utf8')
    expect(nav).toContain("from './mobile-nav'")
    const dialog = await readFile(join(dir, 'Dialog.tsx'), 'utf8')
    expect(dialog).toContain("from './dialog-core'")
    expect(nav + dialog).not.toMatch(/from '@subfloor\/core'/)
  })

  it('copies the menu with the popover under it, each adapter file importing its own module', async () => {
    cwd = await mkdtemp(join(tmpdir(), 'subfloor-eject-'))
    await eject({
      component: 'menu',
      adapter: 'react',
      cwd,
      adapterDir: reactDir,
    })
    const dir = join(cwd, 'src', 'subfloor', 'menu')
    const menu = await readFile(join(dir, 'Menu.tsx'), 'utf8')
    expect(menu).toContain("from './menu-core'")
    const popover = await readFile(join(dir, 'Popover.tsx'), 'utf8')
    expect(popover).toContain("from './popover-core'")
    expect(menu + popover).not.toMatch(/from '@subfloor\/core'/)
  })

  it.each([
    'dialog',
    'mobile-nav',
    'popover',
    'menu',
    'snackbar',
    'select',
    'text-field',
    'text-area',
    'date-field',
    'calendar',
    'time-field',
    'segmented',
    'button',
    'choice',
  ])(
    'the ejected %s loads the copied CSS, not the package CSS',
    async (component) => {
      for (const adapter of ['react', 'astro']) {
        cwd = await mkdtemp(join(tmpdir(), 'subfloor-eject-'))
        const written: string[] = await eject({
          component,
          adapter,
          cwd,
          adapterDir: join(import.meta.dirname, '../..', adapter),
        })
        const names = written.map((file) => basename(file))
        for (const file of written.filter((f) => /\.(tsx|astro)$/.test(f))) {
          const text = await readFile(join(cwd, file), 'utf8')
          // Imports only: comments may name the package.
          expect(text, file).not.toMatch(/(from|import) '@subfloor\/core/)
          for (const [, css] of text.matchAll(/import '\.\/([\w-]+\.css)'/g))
            expect(names, `${file} imports ${css}`).toContain(css)
          for (const [, sibling] of text.matchAll(
            /from '\.\/([\w-]+(?:\.astro)?)'/g,
          ))
            expect(
              names.map((name) => name.replace(/\.tsx?$/, '')),
              `${file} imports ${sibling}`,
            ).toContain(sibling)
        }
        await rm(cwd, { recursive: true, force: true })
      }
    },
  )

  // On macOS and Windows, file names usually ignore case: with `dialog.ts` and `Dialog.tsx` in one
  // folder, `./Dialog` and `./dialog` can each mean either (SUB-30). Any of the copies may be in
  // the folder together, as another adapter can be added later.
  it.each(Object.keys(COMPONENTS))(
    'no two files of the ejected %s have the same name but for case and extension',
    async (component) => {
      cwd = await mkdtemp(join(tmpdir(), 'subfloor-eject-'))
      const files = new Set<string>()
      for (const adapter of [undefined, 'react', 'astro'])
        for (const file of (await eject({
          component,
          adapter,
          cwd,
          adapterDir: adapter && join(import.meta.dirname, '../..', adapter),
        })) as string[])
          files.add(basename(file))
      // Others are imported with their extension.
      const names = [...files]
        .filter((file) => /\.tsx?$/.test(file))
        .map((file) => file.replace(/\.tsx?$/, '').toLowerCase())
      expect(names.length).toBeGreaterThan(0)
      expect(names.filter((name, i) => names.indexOf(name) !== i)).toEqual([])
    },
  )

  // R-205: beside the installed component, a copy's script finds only its own elements, and its
  // numbered ids are its own. The browser tests (`eject-beside.spec.ts`) use them on one page.
  it.each(Object.keys(COMPONENTS))(
    'the ejected %s has attributes and ids of its own',
    async (component) => {
      cwd = await mkdtemp(join(tmpdir(), 'subfloor-eject-'))
      const hooks = Object.values(COMPONENTS as Record<string, Parts>).flatMap(
        ({ hook }) => hook ?? [],
      )
      expect(hooks.length).toBeGreaterThan(10)
      const written: string[] = await eject({
        component,
        adapter: 'react',
        cwd,
        adapterDir: reactDir,
      })
      for (const file of written) {
        const text = await readFile(join(cwd, file), 'utf8')
        for (const hook of hooks) {
          expect(text).not.toMatch(new RegExp(`${hook}(?![\\w-])`))
          const name = hook
            .replace('data-', '')
            .replace(/-(\w)/g, (_, letter: string) => letter.toUpperCase())
          expect(text).not.toMatch(new RegExp(`dataset\\.${name}(?!\\w)`))
        }
        for (const [, before] of text.matchAll(/(\S*)-\$\{\+\+count\}/g))
          expect(before).toMatch(new RegExp(`-ejected-${component}$`))
      }
    },
  )

  it('refuses an unknown component or adapter', async () => {
    cwd = await mkdtemp(join(tmpdir(), 'subfloor-eject-'))
    await expect(eject({ component: 'carousel', cwd })).rejects.toThrow(
      /Unknown component/,
    )
    await expect(
      eject({ component: 'modal', adapter: 'vue', cwd }),
    ).rejects.toThrow(/Unknown adapter/)
  })
})
