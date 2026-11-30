import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

// R-41: the dark colours are written twice, for browsers without `light-dark()` and for those with
// it. Every Playwright browser has it, so only this test looks at the first list.

const css = await readFile(
  join(import.meta.dirname, '../src/styles/tokens.css'),
  'utf8',
)

/**
 * The custom properties declared in a piece of CSS. A simple parser, enough for the colours and
 * sizes in tokens.css: it would misread a `;` inside a value (as in `url()` or a string), or a
 * declaration inside a comment.
 */
const declared = (text: string) =>
  Object.fromEntries(
    [...text.matchAll(/(--sf-[\w-]+):\s*([^;]+);/g)].map(([, name, value]) => [
      name!,
      // Prettier may break a long value over several lines.
      value!
        .replace(/\s+/g, ' ')
        .replace(/\( /g, '(')
        .replace(/ \)/g, ')')
        .trim(),
    ]),
  )

const media = css.indexOf('@media (prefers-color-scheme: dark)')
const supports = css.indexOf('@supports (color: light-dark(')

describe('tokens', () => {
  it('have the same light and dark colours with and without light-dark()', () => {
    expect(media).toBeGreaterThan(0)
    // Later, so it wins where it is supported.
    expect(supports).toBeGreaterThan(media)
    const light = declared(css.slice(0, media))
    const dark = declared(css.slice(media, supports))
    const both = declared(css.slice(supports))
    expect(Object.keys(dark).length).toBeGreaterThan(0)
    expect(both).toEqual(
      Object.fromEntries(
        Object.entries(dark).map(([name, value]) => [
          name,
          `light-dark(${light[name]}, ${value})`,
        ]),
      ),
    )
  })
})
