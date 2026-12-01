# @subfloor/react

Accessible, native-first UI components for React 19: dialogs, menus, popovers, form fields, buttons and more. They work in the Next.js App Router. The behaviour is in [`@subfloor/core`](https://www.npmjs.com/package/@subfloor/core).

```sh
pnpm add @subfloor/core @subfloor/react
```

Import the base styles once, for example in the root layout. Each component brings its own styles.

```ts
import '@subfloor/core/base.css'
```

```tsx
'use client'

import { DateField } from '@subfloor/react'
import { useState } from 'react'

export function ValidUntil() {
  const [date, setDate] = useState('') // text such as 2026-11-30
  return <DateField label="Valid until" value={date} onValueChange={setDate} />
}
```

Documentation, live demos and tokens: https://phunkhouse.github.io/subfloor/

All `@subfloor/*` packages share one version: update them together. Before 1.0, a new minor version (such as 0.2.0) can contain breaking changes, so read the changelog first.

MIT
