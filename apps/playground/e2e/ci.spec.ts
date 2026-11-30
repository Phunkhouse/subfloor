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
})
