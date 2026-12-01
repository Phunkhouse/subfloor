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

All `@subfloor/*` packages share one version: update them together. Before 1.0, a new minor version (such as 0.2.0) can contain breaking changes, so read the changelog first.

MIT
