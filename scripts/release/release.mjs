#!/usr/bin/env node
// The steps of `.github/workflows/release.yml` that need this repository (decision 0016). Only
// Node's own modules: the job that can push tags installs no dependencies.
//
//   release.mjs check                 before anything is built
//   release.mjs pack [folder]         packs the built packages; their checksums are an output
//   release.mjs tag                   once npm has all of them with those checksums
//
// `check` and `tag` read VERSION, `check` also TEST_RUN, and `tag` CHECKSUMS.
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import {
  appendFileSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
} from 'node:fs'
import { join, resolve } from 'node:path'
import {
  PACKAGES,
  compareWithNpm,
  missingTags,
  packedProblems,
  releaseProblems,
  tarballName,
} from './rules.mjs'

const ROOT = resolve(import.meta.dirname, '../..')
/** npm can need a few minutes to show a version that was approved. */
const TRIES = 20
const WAIT = 30_000

const run = (command, args, options = {}) =>
  execFileSync(command, args, { cwd: ROOT, encoding: 'utf8', ...options })
const readJson = (path) => JSON.parse(readFileSync(path, 'utf8'))
const folders = () =>
  readdirSync(join(ROOT, 'packages'), { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => join(ROOT, 'packages', entry.name))

function stopOn(problems) {
  if (problems.length) throw new Error(problems.join('\n'))
}

/** The checksum of a public version on npm, or undefined. Any other answer than 404 is an error. */
async function publishedChecksum(name, version) {
  const response = await fetch(
    `https://registry.npmjs.org/${name}/${version}`,
    {
      headers: { 'cache-control': 'no-cache' },
      signal: AbortSignal.timeout(WAIT),
    },
  )
  if (response.status === 404) return undefined
  if (!response.ok)
    throw new Error(`npm answered ${response.status} for ${name}@${version}.`)
  const { dist } = await response.json()
  if (!dist?.integrity)
    throw new Error(`npm has no checksum for ${name}@${version}.`)
  return dist.integrity
}

async function published(version) {
  const entries = PACKAGES.map(async (name) => [
    name,
    await publishedChecksum(name, version),
  ])
  return Object.fromEntries(await Promise.all(entries))
}

const remoteTags = () => run('git', ['ls-remote', '--tags', 'origin'])

async function check(version, testRun) {
  stopOn(
    releaseProblems({
      version,
      testRun,
      ref: process.env.GITHUB_REF,
      manifests: folders().map((dir) => readJson(join(dir, 'package.json'))),
      changesets: readdirSync(join(ROOT, '.changeset')),
    }),
  )
  if (!testRun) {
    const found = await published(version)
    const names = PACKAGES.filter((name) => found[name])
    if (names.length)
      throw new Error(`npm already has ${version} of ${names.join(', ')}.`)
    const missing = missingTags(remoteTags(), version)
    if (missing.length !== PACKAGES.length)
      throw new Error(`There are already tags for ${version}.`)
  }
  console.log(`${version} can be ${testRun ? 'tried' : 'released'}.`)
}

function pack(folder) {
  rmSync(folder, { recursive: true, force: true })
  mkdirSync(folder, { recursive: true })
  const checksums = {}
  for (const dir of folders()) {
    const { name, version } = readJson(join(dir, 'package.json'))
    if (!PACKAGES.includes(name)) continue
    run('pnpm', ['pack', '--pack-destination', folder], { cwd: dir })
    const file = join(folder, tarballName(name, version))
    const manifest = run('tar', ['-xzOf', file, 'package/package.json'])
    stopOn(packedProblems(name, version, JSON.parse(manifest)))
    const hash = createHash('sha512').update(readFileSync(file))
    checksums[name] = `sha512-${hash.digest('base64')}`
    console.log(`${file}\n  ${checksums[name]}`)
  }
  compareWithNpm(checksums, {}) // All of them are there.
  // An output, not a file beside them: another job could replace an artifact.
  if (process.env.GITHUB_OUTPUT)
    appendFileSync(
      process.env.GITHUB_OUTPUT,
      `checksums=${JSON.stringify(checksums)}\n`,
    )
}

async function tag(version, checksums) {
  for (let left = TRIES; ; left--) {
    const { missing, different } = compareWithNpm(
      checksums,
      await published(version),
    )
    if (different.length)
      throw new Error(
        `npm has other files than this run packed: ${different.join(', ')}. No tags were made.`,
      )
    if (!missing.length) break
    if (left <= 1)
      throw new Error(
        `Not public on npm: ${missing.join(', ')}. No tags were made. Approve them there, then run this job again.`,
      )
    console.log(`Waiting for ${missing.join(', ')} on npm.`)
    await new Promise((done) => setTimeout(done, WAIT))
  }

  const commit = run('git', ['rev-parse', 'HEAD']).trim()
  const tags = missingTags(remoteTags(), version, commit)
  if (!tags.length) return console.log('All tags are already there.')
  const bot = [
    ['-c', 'user.name=github-actions[bot]'],
    ['-c', 'user.email=41898282+github-actions[bot]@users.noreply.github.com'],
  ].flat()
  for (const name of tags)
    run('git', [...bot, 'tag', '-a', name, '-m', name, commit])
  // All or none.
  run('git', [
    'push',
    '--atomic',
    'origin',
    ...tags.map((name) => `refs/tags/${name}`),
  ])
  console.log(`Tagged ${commit}: ${tags.join(', ')}`)
}

const { VERSION = '', TEST_RUN, CHECKSUMS = '{}' } = process.env
const [command, folder = 'dist/release'] = process.argv.slice(2)
try {
  // Only exactly `false` is a real release.
  if (command === 'check') await check(VERSION, TEST_RUN !== 'false')
  else if (command === 'pack') pack(resolve(ROOT, folder))
  else if (command === 'tag') await tag(VERSION, JSON.parse(CHECKSUMS))
  else throw new Error('Use check, pack or tag.')
} catch (error) {
  console.error(error.message)
  process.exitCode = 1
}
