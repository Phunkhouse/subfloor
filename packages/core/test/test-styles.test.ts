// @vitest-environment happy-dom
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { computeAccessibleName } from 'dom-accessibility-api'
import { afterEach, describe, expect, it } from 'vitest'
import { addTestStyles, testStyles } from '../src/testing'

// R-133: a component test names a Subfloor button as a browser does once `addTestStyles()` ran,
// although happy-dom ignores the kit's CSS in `@layer`.

const css = await readFile(
  join(import.meta.dirname, '../src/styles/button.css'),
  'utf8',
)

/** The button markup the React and Astro adapters render (ButtonContent), with the kit's CSS. */
function nameOf({
  busy = false,
  busyLabel,
  pending = false,
}: {
  busy?: boolean
  busyLabel?: string
  pending?: boolean
}) {
  const host = document.createElement('div')
  host.innerHTML = `<style>${css}</style>
<button class="sf-button" type="button"${busy ? ' aria-busy="true"' : ''}>
  <span class="sf-button__label">Save${pending ? '<span data-sf-pending hidden></span>' : ''}</span>
  <span class="sf-button__busy">
    <span class="sf-button__spinner" aria-hidden="true"></span>
    ${busyLabel ? `<span class="sf-button__busy-label">${busyLabel}</span>` : ''}
  </span>
</button>`
  document.body.append(host)
  return computeAccessibleName(host.querySelector('button')!)
}

afterEach(() => {
  document.body.replaceChildren()
  document.head.replaceChildren()
})

describe('without addTestStyles', () => {
  it("names a button by its label and its busy words: the kit's CSS in @layer does not apply", () => {
    expect(nameOf({ busyLabel: 'Saving…' })).toBe('Save Saving…')
  })
})

describe('with addTestStyles', () => {
  it('names an idle button by its label, also when it has busy words', () => {
    addTestStyles()
    expect(nameOf({})).toBe('Save')
    expect(nameOf({ busyLabel: 'Saving…' })).toBe('Save')
  })

  it('names a busy button by its busy words, or by its label without them', () => {
    addTestStyles()
    expect(nameOf({ busy: true, busyLabel: 'Saving…' })).toBe('Saving…')
    expect(nameOf({ busy: true })).toBe('Save')
  })

  it('names a loading link by its busy words', () => {
    addTestStyles()
    expect(nameOf({ pending: true, busyLabel: 'Opening…' })).toBe('Opening…')
  })

  it('adds the styles once', () => {
    expect(addTestStyles()).toBe(addTestStyles())
    expect(
      document.querySelectorAll('style[data-sf-test-styles]'),
    ).toHaveLength(1)
  })
})

/** Rules as selector → declarations, with comments and whitespace made comparable. */
function rules(text: string) {
  const flat = text
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\s+/g, ' ')
    .replace(/\( /g, '(')
    .replace(/ \)/g, ')')
  const found = new Map<string, string[]>()
  for (const [, selector, body] of flat.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    const key = selector!.trim()
    const declarations = body!
      .split(';')
      .map((part) => part.trim())
      .filter(Boolean)
    found.set(key, [...(found.get(key) ?? []), ...declarations])
  }
  return found
}

/** The one rewrite testStyles makes for happy-dom (see testing.ts). */
const forHappyDom = (selector: string) =>
  selector.replace(
    ':has(> .sf-button__busy > .sf-button__busy-label)',
    ':has(.sf-button__busy-label)',
  )

it('repeats only rules that button.css has, so the two cannot drift apart', () => {
  const kit = new Map(
    [...rules(css)].map(([selector, declarations]) => [
      forHappyDom(selector),
      declarations,
    ]),
  )
  const copied = rules(testStyles)
  expect(copied.size).toBe(3)
  for (const [selector, declarations] of copied) {
    expect(kit.get(selector), selector).toEqual(
      expect.arrayContaining(declarations),
    )
  }
})
