# @subfloor/astro

Accessible, native-first UI components for Astro: dialogs, menus, popovers, form fields, buttons and more. They are shipped as source. The behaviour is in [`@subfloor/core`](https://www.npmjs.com/package/@subfloor/core).

```sh
pnpm add @subfloor/core @subfloor/astro
```

Import the base styles once, for example in the layout. Each component brings its own styles.

```astro
---
import '@subfloor/core/base.css'
import DateField from '@subfloor/astro/DateField.astro'
---

<DateField id="until" name="until" label="Valid until" />
```

Documentation, live demos and tokens: https://phunkhouse.github.io/subfloor/

All `@subfloor/*` packages share one version: update the ones you use together.

```sh
pnpm up @subfloor/core@<version> @subfloor/astro@<version>
```

Name the version: without it, `pnpm up` stays in the range of your `package.json`, and `^0.34.0` does not take 1.0.0. A new major version can contain breaking changes, so read the changelog first; before 1.0, a minor one could too.

MIT
