# @subfloor/core

The behaviour, styles and design tokens of Subfloor, a native-first UI foundation. It has no runtime dependencies. Use it with [`@subfloor/react`](https://www.npmjs.com/package/@subfloor/react) or [`@subfloor/astro`](https://www.npmjs.com/package/@subfloor/astro), or with plain HTML.

```sh
pnpm add @subfloor/core
```

With React or Astro, import `@subfloor/core/base.css` once; the components bring their own styles. With plain HTML, also import the styles of what you use, or everything at once with `components.css`:

```ts
import '@subfloor/core/base.css'
import '@subfloor/core/components.css'
import { showSnackbar } from '@subfloor/core'

showSnackbar('Saved')
```

Change the look with the `--sf-*` tokens. All of the CSS is in `@layer subfloor`, so your own CSS outside layers wins. As a last resort, `pnpm exec subfloor eject <component>` copies a component's source into your project; the copy gets no updates.

Documentation, live demos and tokens: https://phunkhouse.github.io/subfloor/

All `@subfloor/*` packages share one version: update the ones you use together.

```sh
pnpm up @subfloor/core@<version>
```

Name the version: without it, `pnpm up` stays in the range of your `package.json`, and `^0.34.0` does not take 1.0.0. A new major version can contain breaking changes, so read the changelog first; before 1.0, a minor one could too.

MIT
