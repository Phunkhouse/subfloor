#!/usr/bin/env node
// Installs the packed packages in a small Next.js and a small Astro app and builds both. The apps
// are outside the repository: inside, the workspace hides files that a package is missing. They also
// use the settings that the consumer rules give for bundling Subfloor (SUB-41): a React island in
// the Astro app needs `vite.resolve.noExternal`, and Vitest in the Next.js app `server.deps.inline`, as
// the React components import their own CSS, which Node cannot load.
//
//   check-install.mjs [folder with the packed packages]
import { execFileSync } from 'node:child_process'
import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { PACKAGES, tarballName } from './rules.mjs'

const ROOT = resolve(import.meta.dirname, '../..')
const folder = resolve(ROOT, process.argv[2] ?? 'dist/release')
const readJson = (path) => JSON.parse(readFileSync(join(ROOT, path), 'utf8'))
const { version } = readJson('packages/core/package.json')
const { packageManager } = readJson('package.json')
// The versions that our own apps are tested with.
const next = readJson('apps/next-fixture/package.json')
const playground = readJson('apps/playground/package.json').dependencies
const { astro } = playground
const { vitest } = readJson('package.json').devDependencies
const types = readJson('package.json').devDependencies['@types/node']

const tarball = (name) => join(folder, tarballName(name, version))
const run = (command, args, cwd, output = 'inherit') =>
  execFileSync(command, args, {
    cwd,
    encoding: 'utf8',
    stdio: ['ignore', output, 'inherit'],
    timeout: 300_000,
    env: {
      ...process.env,
      ASTRO_TELEMETRY_DISABLED: '1',
      NEXT_TELEMETRY_DISABLED: '1',
    },
  })
const missing = []
const need = (where, text, parts) => {
  for (const part of parts)
    if (!text.includes(part)) missing.push(`${where}: ${part}`)
}

/** Text of all files below a folder with one of these endings. */
const textOf = (dir, endings) =>
  readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter(
      (entry) =>
        entry.isFile() && endings.some((ending) => entry.name.endsWith(ending)),
    )
    .map((entry) => readFileSync(join(entry.parentPath, entry.name), 'utf8'))
    .join('\n')

function app(work, name, { dependencies, devDependencies = {}, files }) {
  const dir = join(work, name)
  const core = `file:${tarball('@subfloor/core')}`
  const all = {
    ...files,
    'package.json': JSON.stringify({
      name,
      private: true,
      type: 'module',
      packageManager,
      dependencies: { '@subfloor/core': core, ...dependencies },
      devDependencies,
    }),
    // React and Astro need this version of the core, which npm does not have yet.
    'pnpm-workspace.yaml': `packages: ['.']
overrides:
  '@subfloor/core': '${core}'
allowBuilds:
  esbuild: true
  sharp: false
`,
  }
  for (const [path, text] of Object.entries(all)) {
    mkdirSync(dirname(join(dir, path)), { recursive: true })
    writeFileSync(join(dir, path), text)
  }
  run('pnpm', ['install', '--no-frozen-lockfile'], dir)
  return dir
}

function checkBuild(name, output) {
  // Styles and scripts can be inside the HTML.
  need(`${name} styles`, textOf(output, ['.css', '.html']), [
    '--sf-touch-target',
    'sf-date__text',
    'sf-calendar__day',
    'sf-button',
  ])
  need(`${name} script`, textOf(output, ['.js', '.html']), [
    'sf-date__native',
    'sf-calendar__day',
  ])
}

function eject(dir, adapter) {
  run(
    'pnpm',
    [
      ...['exec', 'subfloor', 'eject', 'date-field'],
      ...['--adapter', adapter, '--out', 'ejected'],
    ],
    dir,
  )
  const files = readdirSync(join(dir, 'ejected'), { recursive: true })
  need(`${adapter} eject`, files.join('\n'), ['date-field', 'date.css'])
}

const work = mkdtempSync(join(tmpdir(), 'subfloor-install-'))
try {
  for (const name of PACKAGES) {
    const list = run('tar', ['-tzf', tarball(name)], ROOT, 'pipe')
    need(
      name,
      list,
      ['README.md', 'LICENSE', 'CHANGELOG.md'].map((file) => `package/${file}`),
    )
  }
  // Consuming projects read the rules for their version from the installed core.
  need(
    '@subfloor/core',
    run('tar', ['-tzf', tarball('@subfloor/core')], ROOT, 'pipe'),
    ['package/consumer-rules.md'],
  )

  const nextApp = app(work, 'next-app', {
    dependencies: {
      '@subfloor/react': `file:${tarball('@subfloor/react')}`,
      next: next.dependencies.next,
      react: next.dependencies.react,
      'react-dom': next.dependencies['react-dom'],
    },
    devDependencies: {
      '@types/node': types,
      '@types/react': next.devDependencies['@types/react'],
      '@types/react-dom': next.devDependencies['@types/react-dom'],
      typescript: next.devDependencies.typescript,
      vitest,
    },
    files: {
      // The consumer rules' setting for Vitest.
      'vitest.config.ts': `import { defineConfig } from 'vitest/config'
export default defineConfig({
  test: { server: { deps: { inline: [/@subfloor\\//] } } },
})
`,
      'subfloor.test.ts': `import { Button, DateField } from '@subfloor/react'
import { expect, test } from 'vitest'
test('the React components load in Vitest', () => {
  expect(typeof Button).toBe('function')
  expect(typeof DateField).toBe('function')
})
`,
      'app/layout.tsx': `import '@subfloor/core/base.css'
import type { ReactNode } from 'react'
export default function Layout({ children }: { children: ReactNode }) {
  return <html lang="en"><body>{children}</body></html>
}
`,
      'app/field.tsx': `'use client'
import { Button, DateField } from '@subfloor/react'
import { useState } from 'react'
export function ValidUntil() {
  const [date, setDate] = useState('')
  return (
    <>
      <DateField label="Valid until" value={date} onValueChange={setDate} />
      <Button>Save</Button>
    </>
  )
}
`,
      'app/page.tsx': `import { ValidUntil } from './field'
export default function Page() {
  return <ValidUntil />
}
`,
      'tsconfig.json': JSON.stringify({
        compilerOptions: {
          target: 'ES2022',
          lib: ['dom', 'dom.iterable', 'esnext'],
          strict: true,
          noEmit: true,
          module: 'esnext',
          moduleResolution: 'bundler',
          jsx: 'react-jsx',
          // The packages' own types are checked too.
          skipLibCheck: false,
          esModuleInterop: true,
          isolatedModules: true,
          resolveJsonModule: true,
          plugins: [{ name: 'next' }],
        },
        include: ['next-env.d.ts', '**/*.ts', '**/*.tsx'],
        exclude: ['node_modules', 'ejected'],
      }),
    },
  })
  run('pnpm', ['exec', 'next', 'build'], nextApp)
  checkBuild('Next.js', join(nextApp, '.next/static'))
  run('pnpm', ['exec', 'vitest', 'run'], nextApp)
  eject(nextApp, 'react')

  const astroApp = app(work, 'astro-app', {
    dependencies: {
      '@subfloor/astro': `file:${tarball('@subfloor/astro')}`,
      '@subfloor/react': `file:${tarball('@subfloor/react')}`,
      '@astrojs/react': playground['@astrojs/react'],
      astro,
      react: playground.react,
      'react-dom': playground['react-dom'],
    },
    files: {
      // The consumer rules' setting for React islands in Astro.
      'astro.config.mjs': `import react from '@astrojs/react'
import { defineConfig } from 'astro/config'
export default defineConfig({
  integrations: [react()],
  vite: { resolve: { noExternal: ['@subfloor/core', '@subfloor/react'] } },
})
`,
      'src/components/Island.tsx': `import { Button } from '@subfloor/react'
export default function Island() {
  return <Button>Saved from React</Button>
}
`,
      'src/pages/index.astro': `---
import '@subfloor/core/base.css'
import Button from '@subfloor/astro/Button.astro'
import DateField from '@subfloor/astro/DateField.astro'
import Island from '../components/Island'
---
<html lang="en">
  <head><meta charset="utf-8" /><title>Check</title></head>
  <body>
    <DateField id="until" name="until" label="Valid until" />
    <Button>Save</Button>
    <Island client:load />
  </body>
</html>
`,
    },
  })
  run('pnpm', ['exec', 'astro', 'build'], astroApp)
  checkBuild('Astro', join(astroApp, 'dist'))
  need('Astro page', textOf(join(astroApp, 'dist'), ['index.html']), [
    'data-sf-date',
    'id="until"',
    'Valid until',
    // The React island, rendered on the server.
    'astro-island',
    'Saved from React',
  ])
  eject(astroApp, 'astro')
} finally {
  rmSync(work, { recursive: true, force: true })
}

if (missing.length) {
  console.error(`Missing:\n${missing.join('\n')}`)
  process.exitCode = 1
} else
  console.log(
    `${version} installs and builds in both apps, with a React island in Astro and Vitest.`,
  )
