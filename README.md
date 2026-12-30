<p align="center">
  <img src="apps/playground/public/favicon.svg" width="72" height="72" alt="" />
</p>

<h1 align="center">Subfloor</h1>

<p align="center">
  <strong>Accessible by default. Styled by you.</strong><br />
  Native-first UI components for React and Astro.
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/@subfloor/core"><img src="https://img.shields.io/npm/v/@subfloor/core?label=npm&color=3A4CF0" alt="npm version" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/licence-MIT-3A4CF0" alt="MIT licence" /></a>
</p>

<p align="center">
  <a href="https://phunkhouse.github.io/subfloor/"><strong>Documentation and live demos →</strong></a>
</p>

---

Like a subfloor, it is the layer under the visible design. The components already behave right (keyboard, focus, screen readers, scroll locking, touch) and have almost no look of their own, so a project puts its design on top. A fix made here reaches every project that uses it.

## Components

- **Overlays:** Modal, Sidepanel, Sheet, Mobile nav, Popover, Menu, Theme menu, Snackbar
- **Form fields:** TextField, TextArea, Select, NumberField, FileField, DateField, Calendar (one day or a range; a month, two months or a few weeks; closed days and short words on days, as a delivery-day picker needs), TimeField
- **Choices:** Checkbox, CheckboxGroup, RadioGroup, Switch, Segmented, SegmentedLinks
- **Content:** ScrollRow, Skeleton, Banner, Note, Tag, Count, EmptyState, Disclosure
- **Actions:** Button, ButtonLink, ButtonLook

Each one has a page in the [documentation](https://phunkhouse.github.io/subfloor/) with a live demo, its markup, its tokens and how to customise it.

## Install

```sh
pnpm add @subfloor/core @subfloor/react   # React 19 / Next.js
pnpm add @subfloor/core @subfloor/astro   # Astro
```

Import the base styles once, in the root layout or global stylesheet. Each component brings its own styles, so a page loads only what it uses.

```css
@import '@subfloor/core/base.css';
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

```astro
---
import Modal from '@subfloor/astro/Modal.astro'
---

<button command="show-modal" commandfor="confirm">
  Delete
</button>
<Modal id="confirm" title="Delete project?">
  …
</Modal>
```

The React components import their own CSS. Next.js bundles it by itself; elsewhere, tell Vite to bundle Subfloor rather than leave it to Node, or the build fails with `Unknown file extension ".css"`:

```js
// astro.config.mjs, with React islands
export default defineConfig({
  integrations: [react()],
  vite: { resolve: { noExternal: ['@subfloor/core', '@subfloor/react'] } },
})

// vitest.config.ts, for tests that import @subfloor/react
export default defineConfig({
  test: { server: { deps: { inline: [/@subfloor\//] } } },
})
```

In a test DOM, call `addTestStyles()` from `@subfloor/core/testing` in the setup file, so a button is named as in a browser; under jsdom, also `addTestStandIns()`, which adds the browser APIs the kit calls that jsdom lacks. Opening menus and popovers, and moving through them by keyboard, belong in browser tests. The [rules for projects](packages/core/consumer-rules.md) say more.

Without React or Astro, use the behaviour from `@subfloor/core` (`createDialog`, `showSnackbar`, …) with the styles of what you use (`@subfloor/core/styles/snackbar.css`), or all of them (`@subfloor/core/components.css`).

The three packages share one version. Update the ones you use together:

```sh
pnpm up @subfloor/core@<version> @subfloor/react@<version>   # or @subfloor/astro@<version>
```

Name the version: without it, `pnpm up` stays in the range of your `package.json`, and `^0.34.0` does not take 1.0.0. A new major version can contain breaking changes, so read the changelog first; before 1.0, a minor one could too.

## Browser support

Safari and iOS 17.4+, and the last two versions of Chromium-based browsers (Chrome, Edge) and Firefox. The tests run with Playwright in Chromium, WebKit and Firefox, at desktop and phone sizes, with and without JavaScript.

## How it works

- **Native first.** A modal `<dialog>` gives the top layer, the inert page, Escape and focus containment; `popover` and CSS anchor positioning place panels and menus; Invoker Commands (`command="show-modal"`) open them without script. TypeScript fills only what the platform lacks, such as the touch scroll lock on iOS, a backdrop click that ignores drags, focus back on the opener in Safari, real closing transitions, and the calendar and time lists.
- **One core, thin adapters.** All behaviour and CSS live in `@subfloor/core`, which has no runtime dependencies. `@subfloor/react` and `@subfloor/astro` only render its markup.
- **Customise without forking.** Every visual value is a `--sf-*` token, parts are `sf-<component>__<part>` classes and states are data attributes. All kit CSS is in `@layer subfloor`, so your CSS and Tailwind utilities win without `!important`. As a last resort, `pnpm exec subfloor eject <component>` copies a component's source into your project.
- **Light and dark** follow the page's `color-scheme`.

The requirements (R-01 to R-188) came mostly from pitfalls found in real projects. They and their tests are in the [specification](docs/SPEC.md), and the reasons behind the main choices are in the [decision records](docs/decisions/README.md).

## Limitations

- Playwright's WebKit is not iOS Safari. Real-finger checks on an iPhone are manual ([design](docs/design/README.md#manual-check-on-a-phone)).
- Without JavaScript, there is no closing transition and no touch scroll lock in iOS Safari, and WebKit does not return focus. Opening needs Invoker Commands, and nothing blocks repeat presses on a button, so servers must still handle duplicates safely.
- Select's open list has the kit's look where the browser supports `appearance: base-select` (Chrome 135+, Safari 27+). Firefox and older Safari show their own list or picker ([0019](docs/decisions/0019-select-list-styled-on-phones.md)).
- Before Safari 26, popovers are a sheet along the bottom edge ([0004](docs/decisions/0004-native-popover-and-anchor-positioning.md)).

## Development

This repository holds the three packages, the documentation site (`apps/playground`, also the Playwright target) and a small Next.js app (`apps/next-fixture`) that checks the React components in a real build. You need Node 26 (`.nvmrc`) and pnpm 12 (`packageManager`).

```sh
pnpm install
pnpm dev                 # documentation on http://localhost:4321
pnpm verify              # format, lint, typecheck, unit tests, build
pnpm --filter playground exec playwright install chromium webkit firefox   # once
pnpm test:e2e            # Playwright: Chromium, WebKit, Firefox, Pixel 7, iPhone 15, with and without JS
```

All commands are in [AGENTS.md](AGENTS.md#commands). More: [status](docs/STATUS.md), [backlog](docs/BACKLOG.md), [assumptions](docs/assumptions.md), [releases](docs/runbook.md), [design](docs/design/README.md), and [rules for projects that use Subfloor](packages/core/consumer-rules.md), which come with `@subfloor/core`.

## Licence

[MIT](LICENSE)
