import {
  mkdir,
  mkdtemp,
  realpath,
  rm,
  symlink,
  writeFile,
} from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import ts from 'typescript'
import { afterAll, beforeAll, expect, it } from 'vitest'
// @ts-expect-error: plain JavaScript CLI module without types
import { COMPONENTS, eject } from '../bin/eject.mjs'

// R-203: each React component compiles as it was ejected, on its own. React's types are the only
// ones it finds: no other copies, and no installed Subfloor that could stand in for a missing type.

const root = join(import.meta.dirname, '../../..')
const reactDir = join(root, 'packages/react')
let cwd = ''
let options: ts.CompilerOptions
let host: ts.CompilerHost

beforeAll(async () => {
  cwd = await realpath(await mkdtemp(join(tmpdir(), 'subfloor-eject-types-')))
  await mkdir(join(cwd, 'node_modules'))
  await symlink(
    join(reactDir, 'node_modules/@types'),
    join(cwd, 'node_modules/@types'),
  )
  // The project's bundler knows CSS imports.
  await writeFile(join(cwd, 'css.d.ts'), "declare module '*.css'\n")

  const config = ts.readConfigFile(join(root, 'tsconfig.base.json'), (file) =>
    ts.sys.readFile(file),
  )
  options = {
    ...ts.parseJsonConfigFileContent(config.config, ts.sys, cwd).options,
    jsx: ts.JsxEmit.ReactJSX,
    types: [],
    forceConsistentCasingInFileNames: true,
  }
  // TypeScript's and React's own files are read once for all the components.
  host = ts.createCompilerHost(options)
  const read = host.getSourceFile.bind(host)
  const shared = new Map<string, ts.SourceFile | undefined>()
  host.getSourceFile = (file, ...rest) => {
    if (!file.includes('/node_modules/')) return read(file, ...rest)
    if (!shared.has(file)) shared.set(file, read(file, ...rest))
    return shared.get(file)
  }
})
afterAll(() => rm(cwd, { recursive: true, force: true }))

it.each(Object.keys(COMPONENTS))(
  'the ejected React %s compiles on its own',
  async (component) => {
    const written: string[] = await eject({
      component,
      adapter: 'react',
      cwd,
      adapterDir: reactDir,
    })
    const files = written
      .filter((file) => /\.tsx?$/.test(file))
      .map((file) => join(cwd, file))
    expect(files.some((file) => file.endsWith('.tsx'))).toBe(true)
    const program = ts.createProgram(
      [join(cwd, 'css.d.ts'), ...files],
      options,
      host,
    )
    expect(
      ts
        .getPreEmitDiagnostics(program)
        .map((problem) => ts.formatDiagnostic(problem, host)),
    ).toEqual([])
  },
  // The first one reads the DOM's and React's types.
  30_000,
)
