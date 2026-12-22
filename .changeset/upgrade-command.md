---
'@subfloor/core': patch
'@subfloor/react': patch
'@subfloor/astro': patch
---

The rules for projects and the READMEs give an upgrade command that names the version (SUB-126). `pnpm up` without one stays in the range of `package.json`: before 1.0, `^0.33.0` does not take 0.34.0, and pnpm reports no error. Use `pnpm up @subfloor/core@<version> @subfloor/react@<version>`, or `@subfloor/astro`, with the packages your project has.
