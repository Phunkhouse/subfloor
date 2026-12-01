# Subfloor

A native-first UI foundation for the owner's projects (Next.js and Astro today). Like a subfloor, it is the layer under the visible design: overlays that do not let the page scroll behind them, keep focus where it belongs and work before JavaScript arrives. A fix made here reaches every project.

It has **Modal**, **Sidepanel/Sheet**, **Mobile nav**, **Popover**, **Menu**, **Snackbar**, form fields (**Select**, **TextField**, **TextArea**, **DateField**, **TimeField**, **Checkbox**, **CheckboxGroup**, **RadioGroup**, **Switch**), **Segmented** (radio buttons or links), and **Button** and **ButtonLink**. Later work is in the [backlog](docs/BACKLOG.md), in Vikunja.

## Packages

| Package             | What it is                                                                                                                                                                                                                                                                                                                                                                                                                     |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `@subfloor/core`    | `base.css`, per-component `styles/*.css`, `components.css`, `tokens.css`, optional `tailwind.css`, and the behaviour (`createDialog`, `initDialogs`, `createMobileNav`, `createPopover`, `createMenu`, `showSnackbar`, `initSegmented`, `initClearButtons`, `initDateFields`, `initTimeFields`, `initChoices`, `setIndeterminate`, `setButtonBusy`, `lockScroll`). No runtime dependencies. Also the `subfloor eject` command. |
| `@subfloor/react`   | `Dialog`, `Modal`, `Sidepanel`, `MobileNav`, `Popover`, `Menu`, `Snackbar`, `Select`, `TextField`, `TextArea`, `DateField`, `TimeField`, `Checkbox`, `CheckboxGroup`, `RadioGroup`, `Switch`, `Segmented`, `SegmentedLinks`, `Button`, `ButtonLink` for React 19; works in the Next.js App Router.                                                                                                                             |
| `@subfloor/astro`   | `Dialog.astro`, `Modal.astro`, `Sidepanel.astro`, `MobileNav.astro`, `Popover.astro`, `Menu.astro`, `Snackbar.astro`, `Select.astro`, `TextField.astro`, `TextArea.astro`, `DateField.astro`, `TimeField.astro`, `Checkbox.astro`, `CheckboxGroup.astro`, `RadioGroup.astro`, `Switch.astro`, `Segmented.astro`, `SegmentedLinks.astro`, `Button.astro`, `ButtonLink.astro`, shipped as source.                                |
| `apps/playground`   | Docs and live demos of every component, and the Playwright test target.                                                                                                                                                                                                                                                                                                                                                        |
| `apps/next-fixture` | A minimal Next.js App Router app proving the React components bring their own CSS (`pnpm test:next`).                                                                                                                                                                                                                                                                                                                          |

**Live playground: https://phunkhouse.github.io/subfloor/**. Usage, markup, tokens and customisation for each component are there, starting with a visual overview of the components. GitHub Pages publishes it from `main` (`.github/workflows/pages.yml`). The packages are on npm (`0.3.0`).

```css
/* Once, in the global stylesheet or root layout: tokens and page-level rules.
   Each component brings its own styles, so a page loads only what it uses. */
@import '@subfloor/core/base.css';
```

Plain script without the React or Astro components (`showSnackbar`, `createDialog`, …): import the component styles you use (`@subfloor/core/styles/snackbar.css`) or everything at once (`@subfloor/core/components.css`).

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

## Getting started

Prerequisites: Node 26 (`.nvmrc`), pnpm 12 (`packageManager`).

```sh
pnpm install
pnpm dev                 # playground on http://localhost:4321
pnpm verify              # format, lint, typecheck, unit tests, build
pnpm --filter playground exec playwright install chromium webkit firefox   # once
pnpm test:e2e            # Playwright: Chromium, WebKit, Firefox, Pixel 7, iPhone 15, with and without JS
```

All commands are listed in [AGENTS.md](AGENTS.md#commands).

## How it works

- **Native first.** A modal `<dialog>` gives the top layer, the inert page, Escape and focus containment. Invoker Commands (`command="show-modal"`) open it without script, `<form method="dialog">` closes it, and CSS (`:root:has(:modal)`) locks the page. About 440 lines of TypeScript (without comments) add what the platform lacks: body pinning for iOS touch scrolling, a backdrop click that ignores drags, one `sf:open-change` event per change, `data-state` with a real closing transition, focus back on the opener in Safari, and a sheet that closes when swiped down.
- **One core, thin adapters.** Modal, Sidepanel and Sheet are one dialog with `data-placement`; the mobile nav is that dialog plus `createMobileNav` (links close it, in-page links land, `closeAt`). React and Astro only render the markup and call the core.
- **Customise without forking.** Every value is a `--sf-*` token; all kit CSS is in `@layer subfloor`, so project CSS and Tailwind utilities win without `!important`. `subfloor eject dialog --adapter react` copies the source when a project truly must diverge.

The requirements (R-01 to R-69) came mostly from pitfalls found in Kultomat, Systerna and the other projects; they and their tests are in the [specification](docs/SPEC.md).

## Decisions and trade-offs

- [0001](docs/decisions/0001-one-native-dialog.md) One native dialog for every placement.
- [0002](docs/decisions/0002-scroll-lock.md) Scroll lock: CSS first, body pinning for touch; an empty scrollbar track instead of `scrollbar-gutter` while pinned.
- [0003](docs/decisions/0003-native-focus-containment.md) Focus containment stays native: Tab may visit the browser UI, never the page.
- Behaviour is tested only in real browsers (jsdom has no `showModal`); Vitest covers the scroll lock and eject.

## Limitations

- Playwright WebKit is not iOS Safari: the real-finger check on an iPhone is manual ([design](docs/design/README.md#manual-check-on-a-phone)).
- Without JavaScript: no closing transition, no touch scroll lock in iOS Safari, and WebKit does not return focus. Opening needs Invoker Commands.
- Select's open list has the kit's look only where the browser supports `appearance: base-select`, and never on phones ([0007](docs/decisions/0007-native-select-styled-where-supported.md)).
- Without JavaScript, nothing blocks repeat presses on a button. Servers must still handle duplicates safely ([0011](docs/decisions/0011-button-and-buttonlink.md)).

## Documentation

- [Specification](docs/SPEC.md), [status](docs/STATUS.md), [backlog](docs/BACKLOG.md), [assumptions](docs/assumptions.md), [runbook and releases](docs/runbook.md), [design](docs/design/README.md), [decision records](docs/decisions/README.md).
- [Rules to paste into consuming projects](docs/consumer-rules.md).

## Licence

MIT
