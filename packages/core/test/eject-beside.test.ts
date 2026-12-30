// @vitest-environment happy-dom
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import {
  afterAll,
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest'
// @ts-expect-error: plain JavaScript CLI module without types
import { eject } from '../bin/eject.mjs'

// R-205: an ejected Astro NumberField beside the installed one. Runs the two components' own page
// scripts on a page with a field of each, through Astro's page changes. Each used to find both.

const root = join(import.meta.dirname, '../../..')
const astroDir = join(root, 'packages/astro')
let cwd = ''
let scripts: Record<'installed' | 'ejected', string>
let hooks: Record<'installed' | 'ejected', string>

const parts = (astro: string) => ({
  script: /<script>([\s\S]*)<\/script>/.exec(astro)![1]!,
  hook: /class="sf-number"\s+(data-[\w-]+)=""/.exec(astro)![1]!,
})

beforeAll(async () => {
  // In the repository: for a test with a page, Vitest loads modules only from there.
  const cache = join(root, 'packages/core/node_modules/.cache')
  await mkdir(cache, { recursive: true })
  cwd = await mkdtemp(join(cache, 'eject-beside-'))
  await eject({
    component: 'number-field',
    adapter: 'astro',
    out: 'ui',
    cwd,
    adapterDir: astroDir,
  })
  const copy = join(cwd, 'ui', 'number-field')
  const installed = parts(
    await readFile(join(astroDir, 'src/NumberField.astro'), 'utf8'),
  )
  const ejected = parts(await readFile(join(copy, 'NumberField.astro'), 'utf8'))
  hooks = { installed: installed.hook, ejected: ejected.hook }
  scripts = {
    installed: join(copy, 'installed-script.ts'),
    ejected: join(copy, 'ejected-script.ts'),
  }
  const core = join(root, 'packages/core/src/ui.ts')
  await writeFile(
    scripts.installed,
    installed.script.replace('@subfloor/core', core),
  )
  await writeFile(scripts.ejected, ejected.script)
})
afterAll(() => rm(cwd, { recursive: true, force: true }))

function draw(names: readonly ('installed' | 'ejected')[]) {
  document.body.innerHTML = names
    .map(
      (name) =>
        `<div class="sf-number" ${hooks[name]}=""><button data-step="up"></button><input id="${name}" value="2" data-min="0" data-max="20" data-step="1"></div>`,
    )
    .join('')
}

function press(name: string, how: 'key' | 'button') {
  const input = document.querySelector<HTMLInputElement>(`#${name}`)!
  let changes = 0
  const count = () => changes++
  input.addEventListener('change', count)
  if (how === 'key')
    input.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true }),
    )
  else input.parentElement!.querySelector('button')!.click()
  input.removeEventListener('change', count)
  return { value: input.value, changes }
}
const valueOf = (name: string) =>
  document.querySelector<HTMLInputElement>(`#${name}`)!.value

describe('an ejected NumberField beside the installed one', () => {
  // Each case is a new visit: the scripts run again, and the last visit's listeners are gone.
  let visit = new AbortController()
  beforeEach(() => {
    vi.resetModules()
    visit = new AbortController()
    const add = document.addEventListener.bind(document)
    vi.spyOn(document, 'addEventListener').mockImplementation(
      (type: string, listener: unknown, options?: unknown) =>
        add(
          type,
          listener as EventListener,
          type.startsWith('astro:')
            ? { signal: visit.signal }
            : (options as AddEventListenerOptions),
        ),
    )
  })
  afterEach(() => {
    visit.abort()
    vi.restoreAllMocks()
  })

  it('has an attribute of its own', () => {
    expect(hooks).toEqual({
      installed: 'data-sf-number',
      ejected: 'data-sf-number-ejected',
    })
  })

  it.each([
    [['installed', 'ejected']],
    [['ejected', 'installed']],
    [['installed']],
    [['ejected']],
  ] as const)(
    '%j: one step and one change, on that field only',
    async (names) => {
      draw(names)
      for (const name of names) await import(/* @vite-ignore */ scripts[name])
      // The first page, and after two page changes.
      for (let page = 0; page < 3; page++) {
        if (page > 0) {
          document.dispatchEvent(new Event('astro:before-swap'))
          draw(names)
          document.dispatchEvent(new Event('astro:page-load'))
        }
        for (const name of names) {
          const others = names.filter((other) => other !== name)
          const before = others.map(valueOf)
          const from = Number(valueOf(name))
          expect(press(name, 'key')).toEqual({
            value: `${from + 1}`,
            changes: 1,
          })
          expect(press(name, 'button')).toEqual({
            value: `${from + 2}`,
            changes: 1,
          })
          expect(others.map(valueOf)).toEqual(before)
        }
      }
      document.dispatchEvent(new Event('astro:before-swap'))
    },
  )
})
