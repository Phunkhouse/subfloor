import { execFileSync } from 'node:child_process'
import {
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  renameSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

const root = fileURLToPath(new URL('../../', import.meta.url))
const workflows = join(root, '.github/workflows')
const read = (name: string) => readFileSync(join(workflows, name), 'utf8')

// The workflows' own command, run in a small repository: which files Git lists decides as much as the
// filter does. Git lists only the new name of a moved file, unless told not to (SUB-116).
describe('the file list of a pull request', () => {
  let repo: string
  let base: string

  // No settings of the machine: rename detection can be turned off there.
  const env = {
    PATH: process.env.PATH,
    GIT_CONFIG_GLOBAL: '/dev/null',
    GIT_CONFIG_NOSYSTEM: '1',
    GIT_AUTHOR_NAME: 'Test',
    GIT_AUTHOR_EMAIL: 'test@example.com',
    GIT_COMMITTER_NAME: 'Test',
    GIT_COMMITTER_EMAIL: 'test@example.com',
  }
  const git = (...args: string[]) =>
    execFileSync('git', args, { cwd: repo, env, encoding: 'utf8' }).trim()
  const write = (path: string, text: string) => {
    mkdirSync(dirname(join(repo, path)), { recursive: true })
    writeFileSync(join(repo, path), text)
  }
  const move = (from: string, to: string) => {
    mkdirSync(dirname(join(repo, to)), { recursive: true })
    renameSync(join(repo, from), join(repo, to))
  }

  /** What the workflow would write to its output for these changes. */
  const outcome = (workflow: string, change: () => void) => {
    const command = read(workflow).match(/git diff .*changes\.mjs \w+/)?.[0]
    if (!command) throw new Error(`No file list in ${workflow}`)
    git('switch', '-q', '--detach', base)
    change()
    git('add', '-A')
    git('commit', '-q', '--allow-empty', '-m', 'change')
    return execFileSync(
      'bash',
      [
        '-ec',
        command.replace(
          'scripts/ci/changes.mjs',
          `'${join(root, 'scripts/ci/changes.mjs')}'`,
        ),
      ],
      {
        cwd: repo,
        env: { ...env, BASE: base, HEAD: git('rev-parse', 'HEAD') },
        encoding: 'utf8',
      },
    ).trim()
  }

  beforeAll(() => {
    repo = mkdtempSync(join(tmpdir(), 'subfloor-ci-'))
    git('init', '-q')
    write('packages/core/src/numbers.ts', 'export const one = 1\n'.repeat(20))
    write('docs/guide.md', 'A guide.\n'.repeat(20))
    git('add', '-A')
    git('commit', '-q', '-m', 'base')
    base = git('rev-parse', 'HEAD')
  })
  afterAll(() => rmSync(repo, { recursive: true, force: true }))

  describe.each(['ci.yml', 'e2e.yml'])('%s', (workflow) => {
    it.each<[string, () => void]>([
      [
        'a source file moves into docs/',
        () => move('packages/core/src/numbers.ts', 'docs/numbers.ts'),
      ],
      [
        'a file moves out of docs/',
        () => move('docs/guide.md', 'packages/core/src/guide.ts'),
      ],
      [
        'a source file is deleted',
        () => rmSync(join(repo, 'packages/core/src/numbers.ts')),
      ],
      ['nothing changed', () => {}],
    ])('runs its jobs when %s', (_, change) => {
      expect(outcome(workflow, change)).toBe('code=true')
    })

    it.each<[string, () => void]>([
      ['is renamed', () => move('docs/guide.md', 'docs/manual.md')],
      ['changes', () => write('docs/guide.md', 'Another guide.\n')],
    ])('skips them when only a file in docs/ %s', (_, change) => {
      expect(outcome(workflow, change)).toBe('code=false')
    })
  })
})

// A tag can be moved to other code; a commit cannot (SUB-121). Dependabot updates the id and the version.
describe('actions', () => {
  const uses = readdirSync(workflows)
    .filter((name) => /\.ya?ml$/.test(name))
    .flatMap((name) =>
      [...read(name).matchAll(/^\s*(?:- )?uses:\s*(.+)$/gm)].map((match) => ({
        name,
        value: match[1]!.trim(),
      })),
    )
    // Workflows of this repository come with the commit that runs.
    .filter(({ value }) => !value.startsWith('./'))

  it('are pinned to a full commit id, with the version beside it', () => {
    expect(uses.length).toBeGreaterThan(0)
    expect(
      uses.filter(
        ({ value }) =>
          !/^[\w.-]+(?:\/[\w.-]+)+@[0-9a-f]{40} # v\d+\.\d+\.\d+$/.test(value),
      ),
    ).toEqual([])
  })

  it('have one version each, whichever workflow uses them', () => {
    const versions = new Map<string, Set<string>>()
    for (const { value } of uses) {
      const [action = '', version = ''] = value.split('@')
      versions.set(action, (versions.get(action) ?? new Set()).add(version))
    }
    const several = [...versions].filter(([, found]) => found.size > 1)
    expect(several).toEqual([])
  })
})

// The site describes what npm has, also while a release is only partly public (SUB-128).
describe('the documentation site', () => {
  /** The lines of a block, such as a job, without its comments. */
  const block = (text: string, name: string, indent: string) => {
    const lines = text.split('\n')
    const start = lines.indexOf(`${indent}${name}:`)
    if (start < 0) throw new Error(`No ${name}`)
    const inside = lines.slice(start + 1)
    const end = inside.findIndex(
      (line) => line.trim() !== '' && !line.startsWith(`${indent} `),
    )
    return inside
      .slice(0, end < 0 ? undefined : end)
      .filter((line) => !/^\s*#/.test(line))
      .join('\n')
  }

  it('is published only by a release or by hand, for a version', () => {
    const on = block(read('pages.yml'), 'on', '')
    expect([...on.matchAll(/^ {2}(\w+):/gm)].map((match) => match[1])).toEqual([
      'workflow_call',
      'workflow_dispatch',
    ])
    expect(on.match(/^ {6}version:\n(?: {8}.*\n)*? {8}required: true$/gm))
      // One for each way to start it.
      .toHaveLength(2)
  })

  it('is built from the version’s tag', () => {
    const build = block(read('pages.yml'), 'build', '  ')
    expect(build.match(/uses: actions\/checkout@/g)).toHaveLength(1)
    expect(build).toContain(
      'ref: refs/tags/@subfloor/core@${{ inputs.version }}',
    )
  })

  it('comes after the tags, and not in a test run', () => {
    const site = block(read('release.yml'), 'site', '  ')
    expect(site).toContain('uses: ./.github/workflows/pages.yml')
    expect(site).toMatch(/^ {4}needs: tag$/m)
    expect(site).toContain('if: ${{ !inputs.test_run }}')
    expect(site).toContain('version: ${{ inputs.version }}')
  })

  it('is published by no other workflow', () => {
    const others = readdirSync(workflows).filter(
      (name) =>
        name !== 'pages.yml' &&
        /actions\/deploy-pages|workflows\/pages\.yml/.test(read(name)),
    )
    expect(others).toEqual(['release.yml'])
  })
})
