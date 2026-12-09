# 0008. Segmented as native radio buttons or links, instead of Tabs

Date: 2026-11-29  
Status: accepted (scope approved by the owner, 2026-11-29; SUB-11)

## Context

SUB-11 planned ARIA tabs (a tablist with roving focus). A search of the owner's projects on 2026-11-29 found no `role="tablist"`. They use two other patterns, some of them called tabs: a switch that changes a view, filter or form value in place (`Segmented` in Systerna and Moneyverse, the order chips in Santana), and links between pages or views (`SegmentedLinks` in Systerna, the view and admin tabs in Kultomat). Systerna and Santana build the switch with `aria-pressed` buttons, Moneyverse with radio buttons.

## Decision

- `Segmented` is a labelled group of native radio buttons. `SegmentedLinks` is a row of links with `aria-current`: in a `<nav>` between pages, in a group for views of one page. They share one look (`segmented.css`). No tab roles.
- Choosing, arrow keys, disabled choices and forms are the browser's, with or without JavaScript. Without a `name`, React's `Segmented` makes one up so its buttons are one group, and an empty `form` attribute keeps them out of the form around them.
- A choice made before React hydrates is kept, and `onValueChange` is called once: the rule the owner approved for dialogs and popovers (SUB-21). A controlled parent that keeps its value gets it back, as with React's own radio buttons. Found while building: without this, the row showed the new choice while the app kept the old one.
- A small core script (`enhanceSegmented`, `initSegmented`) fills two gaps: it scrolls a long row to its current choice without moving the page, and again only when that choice changes, so it never pulls back a row the user scrolled (CSS `scroll-initial-target` does it without the script, in Chromium only so far), and it keeps the focus ring where WebKit drops `:focus-visible` from a radio button that an arrow key focused.
- Added 2026-11-30 (R-48): a `ResizeObserver` on the choices shows the current one again when their widths change, as when a web font arrives late, unless the row was scrolled since. The fonts' `loadingdone` event was tried first: it fixed Firefox, but a WebKit row was still wrong after it.
- The fade at the ends of a long row is CSS only (a scroll-driven animation). Its timeline is in a separate, more specific rule, because minifiers fold it into the `animation` shorthand, which browsers then reject (seen in the playground's build).
- Real tabs (panels on one page) wait until a project needs them.
- Amended 2026-12-09 (SUB-70, D-41 in `docs/SPEC.md`): with `wrap`, the choices are equal columns that wrap into rows instead of a row that scrolls, for up to about eight choices; one row stays two to five. `current` marks the value the page loaded with, apart from the chosen one.

Probed in Playwright 1.65.1's builds on 2026-11-29: `scroll-initial-target` in Chromium only; scroll-driven animations in all five projects. Playwright's builds can differ from released browsers.

## Alternatives considered

- ARIA tabs: no project uses them. They need script for the keyboard and for hiding panels, and a fallback without JavaScript. Links must not have tab roles: they are navigation.
- `aria-pressed` buttons: they do not choose until Enter or Space, which suits choices that load data, but every button is a Tab stop, and they need script to change anything or to give a form a value.
- A focus ring on any focus (`:has(:focus)`): no script, but the ring would stay after a mouse click in Chromium and Firefox.
- The fade by script (Santana's `ScrollRow`): works everywhere, but needs scroll and resize listeners for something decorative.

## Consequences

- Arrow keys choose at once. If each choice loads data, each arrow press does too.
- WebKit does not wrap at the ends of a radio group, as Chromium and Firefox do. In Playwright's WebKit, Tab does not reach radio buttons (Option+Tab does).
- Without JavaScript, a long row starts at its beginning except where `scroll-initial-target` is supported, and WebKit loses the focus ring after an arrow key.
- Without scroll-driven animations, a long row scrolls but does not fade.
- `renderLink` is a function, so a server component cannot pass it: use a client component, as with `MobileNav` and `Menu`.
