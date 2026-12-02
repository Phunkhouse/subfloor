---
'@subfloor/core': patch
'@subfloor/react': patch
'@subfloor/astro': patch
---

`consumer-rules.md` and the README now give the settings for bundling Subfloor outside Next.js (SUB-41). The React components import their own CSS, which Node cannot load, so an Astro project with React islands needs `vite: { resolve: { noExternal: ['@subfloor/core', '@subfloor/react'] } }`, and Vitest needs `test: { server: { deps: { inline: [/@subfloor\//] } } }`. Without them, the build or the tests fail with `Unknown file extension ".css"`. No code changed.
