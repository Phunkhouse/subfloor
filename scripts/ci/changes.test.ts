import { describe, expect, it } from 'vitest'
import { changesCode } from './changes.mjs'

describe('changesCode', () => {
  it('skips the checks when only docs/ changed', () => {
    expect(changesCode(['docs/STATUS.md', 'docs/decisions/0001-x.md'])).toBe(
      false,
    )
  })

  it.each([
    ['a package', ['docs/SPEC.md', 'packages/core/src/opener.ts']],
    ['Markdown outside docs/', ['README.md']],
    ['the consumer rules', ['packages/core/consumer-rules.md']],
    ['a changeset', ['.changeset/x.md']],
    ['a workflow', ['.github/workflows/ci.yml']],
    ['a folder that only starts like docs', ['docs-old/x.md']],
  ])('runs them when %s changed', (_, files) => {
    expect(changesCode(files)).toBe(true)
  })

  it('runs them when the list is empty', () => {
    expect(changesCode([])).toBe(true)
    expect(changesCode(['', '  '])).toBe(true)
  })
})
