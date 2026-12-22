// Whether a pull request changes what a CI workflow checks, so it runs its jobs.
//
// `check` (ci.yml): `docs/` is read by no build, test or page (and Prettier skips it), so a PR that
// changes only files there passes without running. Every other file counts, also Markdown
// elsewhere: README, AGENTS and the consumer rules are formatted and shipped.
//
// `e2e` (e2e.yml): the browsers and the Next.js fixture test the packages and the apps. A PR that
// changes only files they never read (Markdown, `docs/`, the root `scripts/`, unit tests, lint and
// format settings, the other workflows) passes without running. Any file not on that list counts,
// so a new kind of file runs the browsers until it is added here.
//
// Usage: git diff --name-only --no-renames <base>...<head> | node scripts/ci/changes.mjs check|e2e
// Prints `code=true` or `code=false`, for $GITHUB_OUTPUT.

import { readFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'

/** Files the browser tests never read. */
const NOT_FOR_BROWSERS = [
  /\.md$/,
  /^docs\//,
  /^scripts\//,
  /^packages\/[^/]+\/test\//,
  /^\.github\/(?!workflows\/e2e\.yml$)/,
  /^(LICENSE|eslint\.config\.mjs|vitest\.config\.ts|\.prettierrc|\.prettierignore)$/,
]

const RULES = {
  check: (file) => !file.startsWith('docs/'),
  e2e: (file) => !NOT_FOR_BROWSERS.some((pattern) => pattern.test(file)),
}

/**
 * True when a changed file matters to the workflow (`check` or `e2e`). No files at all counts:
 * run it.
 */
export function changesCode(files, workflow = 'check') {
  const counts = RULES[workflow]
  if (!counts) throw new Error(`Unknown workflow: ${workflow}`)
  const changed = files.map((file) => file.trim()).filter(Boolean)
  return changed.length === 0 || changed.some(counts)
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const files = readFileSync(0, 'utf8').split('\n')
  console.log(`code=${changesCode(files, process.argv[2])}`)
}
