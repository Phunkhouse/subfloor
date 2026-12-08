// Whether a pull request changes more than the project's documents, so CI runs its checks.
//
// `docs/` is read by no build, test or page (and Prettier skips it), so a PR that changes only
// files there passes CI's required jobs without running them. Every other file counts as code,
// also Markdown elsewhere: README, AGENTS and the consumer rules are formatted and shipped.
//
// Usage: git diff --name-only <base>...<head> | node scripts/ci/changes.mjs
// Prints `code=true` or `code=false`, for $GITHUB_OUTPUT.

import { readFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'

/** True unless every changed file is under `docs/`. No files at all counts as code: run it. */
export function changesCode(files) {
  const changed = files.map((file) => file.trim()).filter(Boolean)
  return (
    changed.length === 0 || changed.some((file) => !file.startsWith('docs/'))
  )
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const files = readFileSync(0, 'utf8').split('\n')
  console.log(`code=${changesCode(files)}`)
}
