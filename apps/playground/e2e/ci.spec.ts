import { readFileSync } from 'node:fs'
import { expect, test } from '@playwright/test'

// CI runs each project in a job of its own (.github/workflows/e2e.yml). One that is only in the
// config would never run there, and nothing else would say so.
test('CI has a job for every project', () => {
  const info = test.info()
  test.skip(info.project.name !== 'chromium', 'the same files everywhere')
  const workflow = readFileSync('../../.github/workflows/e2e.yml', 'utf8')
  const list = /^\s+project: \[([^\]]+)\]$/m.exec(workflow)?.[1]
  const jobs = list?.split(',').map((name) => name.trim())
  expect(jobs?.sort()).toEqual(
    info.config.projects.map((project) => project.name).sort(),
  )
  // WebKit and Firefox run in two shards; a project kept in one job is excluded from the shards and
  // included again as `1/1`. One excluded but not included again would run nowhere.
  const excluded = [...workflow.matchAll(/^\s+- project: (\S+)$/gm)].map(
    (m) => m[1],
  )
  const whole = [
    ...workflow.matchAll(/^\s+- \{ project: (\S+), shard: 1\/1 \}$/gm),
  ].map((m) => m[1])
  expect(excluded.length).toBeGreaterThan(0)
  expect(whole.sort()).toEqual(excluded.sort())
})
