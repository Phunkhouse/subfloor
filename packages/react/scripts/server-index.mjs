// Takes `'use client'` off dist/index.js; tsup's banner puts it on every file. The component
// modules keep it. As a client module, the index would be one boundary around all the components,
// and a server component that renders one of them would load them all, with their CSS
// (decision 0006).
import { readFile, writeFile } from 'node:fs/promises'

const index = new URL('../dist/index.js', import.meta.url)
const code = await readFile(index, 'utf8')
const directive = /^\s*['"]use client['"];?\s*/
if (!directive.test(code))
  throw new Error("dist/index.js does not start with 'use client': check tsup")
await writeFile(index, code.replace(directive, ''))
