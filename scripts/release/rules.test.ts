import { describe, expect, it } from 'vitest'
import {
  PACKAGES,
  REPOSITORY,
  compareWithNpm,
  missingTags,
  packedProblems,
  releaseProblems,
  tarballName,
} from './rules.mjs'

const A = 'a'.repeat(40)
const B = 'b'.repeat(40)

describe('releaseProblems', () => {
  const ready = {
    version: '0.2.0',
    manifests: PACKAGES.map((name) => ({ name, version: '0.2.0' })),
    changesets: ['README.md', 'config.json'],
    ref: 'refs/heads/main',
    testRun: false,
  }

  it('lets a prepared release on main go on', () => {
    expect(releaseProblems(ready)).toEqual([])
  })

  it.each([
    '',
    'v0.2.0',
    '0.2',
    '0.2.0-beta.1',
    '0.2.0\n',
    '0.2.0; ls',
    '00.2.0',
  ])('refuses %j as a version', (version) => {
    expect(releaseProblems({ ...ready, version })).toHaveLength(1)
  })

  it('needs the version in all three packages', () => {
    const [core, ...others] = ready.manifests
    const old = { ...core, version: '0.1.0' }
    expect(releaseProblems({ ...ready, manifests: [old, ...others] })).toEqual([
      '@subfloor/core has version 0.1.0, not 0.2.0.',
    ])
    expect(releaseProblems({ ...ready, manifests: others })).toEqual([
      '@subfloor/core is missing.',
    ])
  })

  it('names a public package that would be left out', () => {
    const extra = { name: '@subfloor/vue', version: '0.2.0' }
    const manifests = [...ready.manifests, extra]
    expect(releaseProblems({ ...ready, manifests })).toHaveLength(1)
    manifests[3] = { ...extra, private: true } as typeof extra
    expect(releaseProblems({ ...ready, manifests })).toEqual([])
  })

  it('needs main and no changesets, but not for a test run', () => {
    const early = {
      ...ready,
      ref: 'refs/heads/feat/x',
      changesets: ['README.md', 'brave-days.md'],
    }
    expect(releaseProblems(early)).toHaveLength(2)
    expect(releaseProblems({ ...early, ref: undefined })).toHaveLength(2)
    expect(releaseProblems({ ...early, testRun: true })).toEqual([])
  })
})

describe('packedProblems', () => {
  const react = {
    name: '@subfloor/react',
    version: '0.2.0',
    repository: { url: REPOSITORY },
    dependencies: { '@subfloor/core': '0.2.0' },
    peerDependencies: { react: '^19.0.0' },
  }
  const problems = (change: object) =>
    packedProblems('@subfloor/react', '0.2.0', { ...react, ...change })

  it('accepts the exact version of the core', () => {
    expect(problems({})).toEqual([])
  })

  it.each(['workspace:*', 'file:../core', '^0.2.0', '0.1.0'])(
    'refuses %s for the core',
    (range) => {
      expect(
        problems({ dependencies: { '@subfloor/core': range } }),
      ).toHaveLength(1)
    },
  )

  it('needs the core, the right version and this repository', () => {
    expect(problems({ dependencies: {} })).toHaveLength(1)
    expect(problems({ version: '0.1.0' })).toHaveLength(1)
    expect(problems({ repository: undefined })).toHaveLength(1)
  })

  it('does not need the core in the core', () => {
    const core = {
      name: '@subfloor/core',
      version: '0.2.0',
      repository: react.repository,
    }
    expect(packedProblems('@subfloor/core', '0.2.0', core)).toEqual([])
  })
})

describe('compareWithNpm', () => {
  const packed = Object.fromEntries(
    PACKAGES.map((name) => [name, `sha512-${name}`]),
  )

  it('passes only when npm has all of them with the same checksums', () => {
    expect(compareWithNpm(packed, packed)).toEqual({
      missing: [],
      different: [],
    })
  })

  it('tells what is not public yet from what is different', () => {
    const published = {
      '@subfloor/core': packed['@subfloor/core'],
      '@subfloor/astro': 'sha512-other',
    }
    expect(compareWithNpm(packed, published)).toEqual({
      missing: ['@subfloor/react'],
      different: ['@subfloor/astro'],
    })
  })

  it('never passes without a checksum of its own', () => {
    expect(() => compareWithNpm({}, {})).toThrow('@subfloor/core')
    expect(() =>
      compareWithNpm({ ...packed, '@subfloor/astro': '' }, packed),
    ).toThrow('@subfloor/astro')
  })
})

describe('missingTags', () => {
  const all = PACKAGES.map((name) => `${name}@0.2.0`)

  it('gives all of them when there are none, also beside older ones', () => {
    expect(missingTags('', '0.2.0', A)).toEqual(all)
    const older = `${B}\trefs/tags/@subfloor/core@0.1.0\n`
    expect(missingTags(older, '0.2.0', A)).toEqual(all)
  })

  it('leaves out one on this commit, annotated or not', () => {
    const remote = [
      `${B}\trefs/tags/@subfloor/core@0.2.0`,
      `${A}\trefs/tags/@subfloor/core@0.2.0^{}`,
      `${A}\trefs/tags/@subfloor/react@0.2.0`,
    ].join('\n')
    expect(missingTags(remote, '0.2.0', A)).toEqual(['@subfloor/astro@0.2.0'])
  })

  it('stops at one on another commit', () => {
    const remote = [
      `${A}\trefs/tags/@subfloor/react@0.2.0`,
      `${B}\trefs/tags/@subfloor/react@0.2.0^{}`,
    ].join('\n')
    expect(() => missingTags(remote, '0.2.0', A)).toThrow('already on')
    expect(missingTags(remote, '0.2.0')).toHaveLength(2)
  })
})

it('names the file as pnpm does', () => {
  expect(tarballName('@subfloor/core', '0.2.0')).toBe('subfloor-core-0.2.0.tgz')
})
