import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import {
  internalTokens,
  unsetTokens,
} from '../apps/playground/src/lib/unset-tokens'

// Every token that the kit's CSS reads is in a table of the documentation (SUB-142). Those with a
// default come from tokens.css by themselves; one without is written by hand, and easily forgotten.

const root = join(import.meta.dirname, '..')
const styles = join(root, 'packages/core/src/styles')
const pages = join(root, 'apps/playground/src/pages')
const withoutComments = (css: string) => css.replace(/\/\*[\s\S]*?\*\//g, '')
const css = Object.fromEntries(
  readdirSync(styles).map((file) => [
    file,
    withoutComments(readFileSync(join(styles, file), 'utf8')),
  ]),
)
// As in TokenTable.astro.
const defaults = new Set(
  [...css['tokens.css']!.split('@media')[0]!.matchAll(/(--sf-[\w-]+):/g)].map(
    ([, name]) => name!,
  ),
)
const read = new Set(
  Object.values(css).flatMap((text) =>
    [...text.matchAll(/var\(\s*(--sf-[\w-]+)/g)].map(([, name]) => name!),
  ),
)

describe('the token tables', () => {
  it('have every token of the kit’s CSS that has no default, and no other', () => {
    expect(defaults.size).toBeGreaterThan(100)
    const unset = [...read].filter((name) => !defaults.has(name))
    expect([...Object.keys(unsetTokens), ...internalTokens].sort()).toEqual(
      unset.sort(),
    )
  })

  it('show each of them on a component’s page, not only in the overview', () => {
    const filters = readdirSync(pages)
      .filter((file) => file.endsWith('.astro'))
      .flatMap((file) => [
        ...readFileSync(join(pages, file), 'utf8').matchAll(
          /<TokenTable\s+only=\{\[([^\]]*)\]\}/g,
        ),
      ])
      .flatMap(([, list]) =>
        [...list!.matchAll(/'([^']+)'/g)].map(([, part]) => part!),
      )
    expect(filters.length).toBeGreaterThan(20)
    expect(
      Object.keys(unsetTokens).filter(
        (name) => !filters.some((part) => name.includes(part)),
      ),
    ).toEqual([])
  })

  it('name only tokens that exist in what they fall back to', () => {
    const named = Object.values(unsetTokens).flatMap(
      (words) => words.match(/--sf-[\w-]+/g) ?? [],
    )
    expect(named.length).toBeGreaterThan(10)
    expect(named.filter((name) => !defaults.has(name))).toEqual([])
  })
})
