import { describe, expect, it } from 'vitest'
import type { DisclosureProps } from '../src/Disclosure'

// R-169, R-170: a Disclosure has a `title` (with `titleAs` and `count`) or its own `summary`, not both.
// This file is typechecked (`pnpm typecheck`): an `@ts-expect-error` that finds no error fails it.

describe('title or summary in the types (R-169)', () => {
  it('takes one of the two, and refuses titleAs or count with a summary', () => {
    const title: DisclosureProps = {
      title: 'Archived',
      titleAs: 'h2',
      count: 2,
    }
    const own: DisclosureProps = { summary: 'Phase: Interview' }
    // @ts-expect-error: one or the other.
    const both: DisclosureProps = { title: 'Archived', summary: 'Phase' }
    // @ts-expect-error: the heading is yours, inside the summary.
    const level: DisclosureProps = { summary: 'Phase', titleAs: 'h2' }
    // @ts-expect-error: so is a count.
    const count: DisclosureProps = { summary: 'Phase', count: 2 }
    // @ts-expect-error: an icon goes with a title; in your own summary, draw it yourself (R-170).
    const icon: DisclosureProps = { summary: 'Phase', icon: 'x' }
    // @ts-expect-error: neither.
    const none: DisclosureProps = {}
    expect([title, own, both, level, count, icon, none]).toHaveLength(7)
  })
})
