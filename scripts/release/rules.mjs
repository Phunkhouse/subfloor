// The rules of a release, without files or network (decision 0016): `release.mjs` uses them.

/** In the order they are staged: React and Astro need this version of the core. */
export const PACKAGES = ['@subfloor/core', '@subfloor/react', '@subfloor/astro']

export const REPOSITORY = 'git+https://github.com/Phunkhouse/subfloor.git'

/** `subfloor-core-0.2.0.tgz`, as `pnpm pack` names it. */
export const tarballName = (name, version) =>
  `${name.replace('@', '').replace('/', '-')}-${version}.tgz`

export const tagName = (name, version) => `${name}@${version}`

/**
 * What is wrong before anything is built. A test run stages nothing, so it can also run between
 * releases and on another branch: only the version counts.
 *
 * `manifests`: the packages' `package.json`. `changesets`: names of the files in `.changeset`.
 */
export function releaseProblems({
  version,
  manifests,
  changesets,
  ref,
  testRun,
}) {
  // No prereleases: npm would need another tag than `latest` for them.
  if (!/^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/.test(version))
    return [`"${version}" is not a version such as 0.2.0.`]
  const problems = []
  for (const name of PACKAGES) {
    const found = manifests.find((manifest) => manifest.name === name)
    if (!found) problems.push(`${name} is missing.`)
    else if (found.version !== version)
      problems.push(`${name} has version ${found.version}, not ${version}.`)
  }
  for (const { name, private: hidden } of manifests)
    if (!hidden && !PACKAGES.includes(name))
      problems.push(`${name} is public, but not part of the release.`)
  if (testRun) return problems

  if (ref !== 'refs/heads/main')
    problems.push(`A release runs on main, not on ${ref || 'an unknown ref'}.`)
  const left = changesets.filter(
    (file) => file.endsWith('.md') && file !== 'README.md',
  )
  if (left.length)
    problems.push(
      `Changesets are left: ${left.join(', ')}. Merge the release PR first.`,
    )
  return problems
}

/** What is wrong with the `package.json` inside a packed package. */
export function packedProblems(name, version, manifest) {
  const problems = []
  if (manifest.name !== name || manifest.version !== version)
    problems.push(
      `${name}@${version}: the file has ${manifest.name}@${manifest.version}.`,
    )
  // npm compares it with the repository that the workflow runs in.
  if (manifest.repository?.url !== REPOSITORY)
    problems.push(`${name}: repository.url is not ${REPOSITORY}.`)
  const ranges = {
    ...manifest.dependencies,
    ...manifest.peerDependencies,
    ...manifest.optionalDependencies,
  }
  for (const [dependency, range] of Object.entries(ranges)) {
    if (/^(workspace|file|link):/.test(range))
      problems.push(`${name}: ${dependency} is "${range}", not a version.`)
    else if (PACKAGES.includes(dependency) && range !== version)
      problems.push(`${name}: ${dependency} is ${range}, not ${version}.`)
  }
  if (name !== '@subfloor/core' && !ranges['@subfloor/core'])
    problems.push(`${name}: it does not depend on @subfloor/core.`)
  return problems
}

/**
 * Compares npm with what was packed. Both are maps of a name to its `sha512-…`; npm's has nothing
 * for a version that is not public (yet).
 */
export function compareWithNpm(packed, published) {
  const missing = []
  const different = []
  for (const name of PACKAGES) {
    if (!packed[name]?.startsWith('sha512-'))
      throw new Error(`There is no checksum for ${name}.`)
    if (!published[name]) missing.push(name)
    else if (published[name] !== packed[name]) different.push(name)
  }
  return { missing, different }
}

/**
 * The tags that are still missing, from the output of `git ls-remote --tags`. One that is on this
 * commit already is fine: the job may run again. One on another commit is never moved. Without a
 * commit, it only looks for them.
 */
export function missingTags(remote, version, commit) {
  const commits = new Map()
  for (const line of remote.split('\n')) {
    const [sha, ref] = line.trim().split(/\s+/)
    if (!ref) continue
    // An annotated tag has two lines; the one with `^{}` has the commit.
    const tag = ref.replace('refs/tags/', '').replace('^{}', '')
    if (ref.endsWith('^{}') || !commits.has(tag)) commits.set(tag, sha)
  }
  return PACKAGES.map((name) => tagName(name, version)).filter((tag) => {
    const found = commits.get(tag)
    if (found && commit && found !== commit)
      throw new Error(`The tag ${tag} is already on ${found}, not ${commit}.`)
    return !found
  })
}
