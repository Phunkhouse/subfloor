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

describe('changesCode for e2e', () => {
  it.each([
    ['docs, README and AGENTS', ['docs/STATUS.md', 'README.md', 'AGENTS.md']],
    [
      'a changeset and a changelog',
      ['.changeset/x.md', 'packages/core/CHANGELOG.md'],
    ],
    ['the consumer rules', ['packages/core/consumer-rules.md']],
    [
      'the release scripts and their tests',
      ['scripts/release/rules.mjs', 'scripts/ci/changes.test.ts'],
    ],
    ['a unit test', ['packages/core/test/eject.test.ts']],
    [
      'ci.yml and release.yml',
      ['.github/workflows/ci.yml', '.github/workflows/release.yml'],
    ],
    [
      'Dependabot and lint settings',
      ['.github/dependabot.yml', 'eslint.config.mjs', '.prettierrc'],
    ],
  ])('skips the browsers when only %s changed', (_, files) => {
    expect(changesCode(files, 'e2e')).toBe(false)
  })

  it.each([
    ['core', ['README.md', 'packages/core/src/opener.ts']],
    ['a style', ['packages/core/src/styles/button.css']],
    ['the playground', ['apps/playground/src/pages/button.astro']],
    ['a browser test', ['apps/playground/e2e/button.spec.ts']],
    ['the Next.js fixture', ['apps/next-fixture/app/page.tsx']],
    ['the lockfile', ['pnpm-lock.yaml']],
    ['the root manifest', ['package.json']],
    ['the Node version', ['.nvmrc']],
    ['e2e.yml', ['.github/workflows/e2e.yml']],
    ['a file it does not know', ['new.config.js']],
  ])('runs them when %s changed', (_, files) => {
    expect(changesCode(files, 'e2e')).toBe(true)
  })

  it('runs them when the list is empty', () => {
    expect(changesCode([], 'e2e')).toBe(true)
  })

  it('refuses an unknown workflow', () => {
    expect(() => changesCode(['a'], 'pages')).toThrow('Unknown workflow')
  })
})
