# Subfloor specification

Facts are marked **confirmed** (by whom, date), **assumption**, **proposal** or **decided** (with a link). The starter pack revision, profile and recipes are recorded in the Governance section of `AGENTS.md`.

## Purpose and users

The owner's projects (Next.js and Astro today, maybe other frameworks later) keep rebuilding the same UI and keep hitting the same bugs, above all overlays whose page still scrolls behind them. Subfloor is one public package set with those defaults built in, so a fix made once reaches every project. It is the layer under the visible design: it makes the floor solid, not pretty. **Confirmed** (owner, 2026-11-27).

Users: the owner and the agents working in the owner's projects. Public on npm under `@subfloor`, with no promises to outside users yet. **Assumption** (the brief says public; support for outside users was not discussed).

## Scope

### Phase 1 (current)

- Monorepo: `@subfloor/core` (tokens, CSS, behaviour), `@subfloor/react`, `@subfloor/astro`, the playground (docs, demos, test target), Changesets, an `eject` command.
- Tokens; **Modal** and **Sidepanel/Sheet** with core, React and Astro adapters and a playground page each.
- Playwright on Chromium and WebKit, desktop and phone, proving R-01 to R-10 (R-11 to R-15 in Phase 2, R-16 to R-21 in Phase 3, R-22 to R-27 in Phase 4, R-28 to R-34 in Phase 5, R-35 to R-40 in Phase 6, R-41 for the colours, R-42 to R-47 for buttons, R-48 for web fonts that arrive late). Desktop Firefox added 2026-11-27 (SUB-14).
- `AGENTS.md` / `CLAUDE.md`, and a rules snippet for consuming projects ([consumer-rules.md](consumer-rules.md)).

**Confirmed** (owner, 2026-11-27; plan approved the same day).

### Phase 2: mobile nav (built, in review)

Scope approved by the owner on 2026-11-27. **Decided** (owner, 2026-11-27). A modal phone menu that is the Phase 1 dialog plus a thin core layer: `createMobileNav` / `initMobileNavs` / `destroyMobileNavs` on `dialog[data-sf-mobile-nav]`, `data-placement="start|end"` (default `end`), links in `ul.sf-mobile-nav__list` inside `nav.sf-mobile-nav__nav`, a new close reason `navigate`, tokens `--sf-mobile-nav-width`, `--sf-color-current`, `--sf-fixed-top` / `--sf-fixed-bottom`, React `MobileNav` (with `renderLink` for a router's `Link`) and Astro `MobileNav.astro`, a playground page, and Playwright tests on all four projects. Requirements R-11 to R-15 below.

Not included: a top sheet under the bar and submenus (SUB-7), drag-to-close (SUB-13).

### Phase 3: Popover and Menu (SUB-9, built, in review)

Scope approved by the owner on 2026-11-27. **Decided** (owner, 2026-11-27; [0004](decisions/0004-native-popover-and-anchor-positioning.md)). A non-modal panel (`[popover][data-sf-popover]`, `createPopover`) and the action menu on it (`[data-sf-menu]`, `role="menu"`, `createMenu`), with React `Popover` and `Menu` and Astro `Popover.astro` and `Menu.astro`, a playground page and Playwright tests on all five projects. Requirements R-16 to R-21 below. Not included: select (SUB-12), listbox and combobox, submenus, opening on hover, a phone bottom-sheet variant.

### Phase 4: Snackbar (SUB-10, built, in review)

Scope approved by the owner on 2026-11-28. **Decided** (owner, 2026-11-28; [0005](decisions/0005-toast-in-the-top-layer-inside-the-open-modal.md)). A short floating message after Systerna's Snackbar: core `showSnackbar` / `createSnackbar` / `initSnackbars`, React `Snackbar`, Astro `Snackbar.astro` (server-rendered), a playground page and Playwright tests on all five projects. Requirements R-22 to R-27 below. Not included: stacked snackbars or a queue, swipe to dismiss, other positions, promise snackbars.

### Phase 5: form fields and the caret (SUB-12, built, in review)

Scope approved by the owner on 2026-11-29. **Decided** (owner, 2026-11-29; [0007](decisions/0007-native-select-styled-where-supported.md)). `Select`, `TextField` and `TextArea` (React and Astro) on one internal field with a label, hint and error, and one caret, also opt-in on Popover and Menu. CSS and markup only, no new core script; a playground page, a Next.js fixture page and Playwright tests on all five projects. Requirements R-28 to R-34 below. Not included: checkboxes, radios and switches, search, number and percent fields, validation logic, a custom rich or multi-select listbox (Systerna's Select and MultiSelect would need it).

### Phase 6: Segmented (SUB-11, built, in review)

Scope approved by the owner on 2026-11-29, in place of Tabs. **Decided** (owner, 2026-11-29; [0008](decisions/0008-segmented-as-radio-buttons-or-links.md)). `Segmented` (native radio buttons) and `SegmentedLinks` (links) in React and Astro with one look, a small core script, a playground page, a Next.js fixture page and Playwright tests on all five projects. Requirements R-35 to R-40 below. Not included: real tabs, Kultomat's sliding pill and loading state, Systerna's shorter phone labels, multiple selection.

### Light and dark colours (SUB-22, built, in review)

Approach and scope proposed to the owner, who answered "yes SUB-22 first" on 2026-11-29. **Decided** ([0010](decisions/0010-colours-follow-color-scheme.md)). The default colours follow the page's `color-scheme`. Requirement R-41 below. Not included: a theme switcher, storing the choice, changes to the projects. The owner confirmed on 2026-11-30 that a page that does not set `color-scheme` stays light, also on a dark device.

### Button and ButtonLink (SUB-23, built, in review)

Scope approved by the owner on 2026-11-30. **Decided** (owner, 2026-11-30; [0011](decisions/0011-button-and-buttonlink.md)). `Button`, a layer on the native `<button>` prepared for work in progress, and `ButtonLink`, a real link with the same look, in React and Astro; a small core script, a playground page, a Next.js fixture page and Playwright tests on all five projects. Requirements R-42 to R-47 below. Not included: dashed, chip, small, large and full-width buttons, toggle buttons, changes to Popover and Menu buttons or to the projects, SUB-25, SUB-26.

### Names

Sidepanel and Snackbar were called Drawer and Toast until 2026-11-29; earlier decision records and Git history use the old names. **Decided** (owner, 2026-11-29; [0009](decisions/0009-sidepanel-and-snackbar-names.md)).

### Out of scope now

Real tabs (panels on one page) wait until a project needs them (owner, 2026-11-29); the API must leave room for them. Publishing to npm, creating the npm organisation and pushing to a remote happen only on the owner's word. **Confirmed** (owner, 2026-11-27).

## Research: pitfalls found in the owner's projects

Read on 2026-11-27, read-only: Kultomat, Systerna, eucal, david-krapka, job-assistant, santana. Each pitfall became a requirement below.

| Pitfall | Where it was seen | Requirement |
| --- | --- | --- |
| `showModal()` makes the page inert but lets it scroll. `overflow: hidden` on the root is ignored by touch scrolling in iOS Safari. | Kultomat fixed it by pinning the body (#163, `lib/use-scroll-lock.ts`); Systerna's kit Dialog (#235) has no lock; david-krapka uses `html.menu-open { overflow: hidden }`. | R-01 |
| The content jumps sideways when the scrollbar goes; `100vw` includes the scrollbar. | Kultomat keeps the track with `overflow-y: scroll`; Systerna sizes dialogs with `100vw`. | R-02 |
| A drag that starts inside the dialog and ends on the backdrop closed it. | Systerna review of #235. | R-03 |
| `onClose` ran twice (the native `close` event after a close the caller asked for); a dialog the browser closed while state said open could not be reopened. | Systerna review of #235. | R-04 |
| A long sheet ran off the top of the screen; scrolling inside a sheet scrolled the page. | Systerna (#235, `max-height: 90dvh` added); Kultomat uses `overscroll-behavior: contain`. | R-05 |
| Exit animations kept the element with a timeout (`CLOSE_MS`). | Kultomat `header-menu.tsx`. | R-06 |
| Focus return and containment hand-rolled differently in every menu; Safari does not focus a clicked button, so "the previously focused element" is the body. | eucal `useFocusTrap`; david-krapka sets `inert` on `main` and `footer` by hand (and broke the skip link, WEB-002); Kultomat's phone menu closes on focus loss (WEB-001). | R-07, R-08 |
| A fixed bottom bar hides the focused control. | Systerna WEB-001. | R-15 |
| Dropdowns inside a panel are clipped by its `overflow`; a snackbar must sit above the bottom bar. | Systerna `clipEdges`, `Snackbar` with `popover="manual"`. | R-16, R-17; R-22, R-23 |
| A native select keeps the browser's own arrow, which looks different in each browser. | santana (owner, 2026-11-28). | R-29, R-30, R-34 |
| A row of tabs on a phone hides its current one until it is scrolled, and scrolling that one into view also moved the page; a focus ring around a choice is cut off by its scrolling row. | Kultomat `admin-tabs.tsx` (#221) and `view-tabs.module.scss`. | R-37, R-39 |
| A web font that arrived after the row had scrolled to its current choice changed the widths, and the choice was cut off (Firefox and WebKit). | Subfloor's own playground with Geist, CI's E2E run on #30, 2026-11-30. | R-48 |
| A row that scrolls sideways does not show that it has more. | Santana `ScrollRow`. | R-40 |
| Subfloor's dark colours followed the device, not the project: wrong where the user chooses (Kultomat, Santana, Moneyverse), in an always dark app (Systerna) and on a light-only site (portfolio), unless the project sets every colour itself. | Survey of the projects, 2026-11-29. | R-41 |
| A busy button that becomes `disabled` drops focus to the page. Moneyverse's busy Button has no `aria-disabled`. | Kultomat disables buttons while they work; Systerna, Santana and Moneyverse each have a Button with `busy`. Survey of the projects, 2026-11-29. | R-43 |
| jsdom has no `showModal`, so unit tests of dialogs test a fallback, not the browser. | Systerna `Dialog.tsx`. | D-03 |

Components rebuilt in almost every project: dialog or sheet, phone menu, dropdown or menu, select, snackbar, theme menu. They match the later phases.

## Requirements

Each is tested in `apps/playground/e2e/` (test names start with the id) on Chromium, WebKit, Firefox, Pixel 7 and iPhone 15 unless the test says why it is skipped.

- **R-01 No background scroll.** While an overlay is open the page does not move: not by wheel, script or touch gesture. The scroll position after closing is the one before opening. Locks nest. Approach: CSS `:root:has(dialog[data-sf-dialog]:modal) { overflow: hidden }` (works without JS) plus pinning the body with `position: fixed` and restoring the offset with `scroll-behavior: auto`. **Decided** ([0002](decisions/0002-scroll-lock.md)).
- **R-02 No layout shift.** The content does not move sideways when the page's scrollbar goes. With the script, the root keeps an empty scrollbar track only if the page had a classic scrollbar; without it, `scrollbar-gutter: stable`. No `100vw` in kit CSS.
- **R-03 Closing.** Escape, the close button and a click on the backdrop close it. A press that starts inside and is released on the backdrop does not.
- **R-04 One change, one event.** The core emits `sf:open-change` once per change with a reason (`escape`, `backdrop`, `button`, `api`). The React adapter calls `onOpenChange` once for each change the user makes and never for a change made through `open`; it reopens after the browser closed it. A dialog opened and closed before React runs its effects stays closed (found by a flaky CI run, 2026-11-27). One opened before React hydrates and still open then stays open, and React reports it once, as the user's change, even if the parent passes `open={false}`; if React already wanted it open, nothing is reported. Strict Mode does not close it (SUB-21; behaviour approved by the owner, 2026-11-29).
- **R-05 Long content.** A dialog or sheet never exceeds the viewport (`dvh`); its body scrolls and does not chain to the page. A sheet keeps clear of `env(safe-area-inset-bottom)`.
- **R-06 Motion.** `data-state` is `open`, `closing` or `closed`. Opening animates from `@starting-style`; closing waits for the transition (not a fixed timeout) before the dialog leaves the top layer; a page that draws no frames (headless WebKit under load, a background tab) never finishes it, so the wait also ends at the transition's own computed end time plus 50 ms (SUB-16). Under `prefers-reduced-motion: reduce` there is no transition.
- **R-07 Focus.** Focus moves into the dialog on open, never reaches the page behind it, and returns to the opener on close, also in Safari. After the last control, Tab may pass through the browser's own UI, as native modal dialogs do. **Decided** ([0003](decisions/0003-native-focus-containment.md)).
- **R-08 Inert background.** Nothing behind an open overlay can be focused or hit.
- **R-09 Customisation without forking.** Every visual value is a `--sf-*` token; all kit CSS is in `@layer subfloor`, so unlayered project CSS and Tailwind utilities override it without `!important`. Variants and state are data attributes.
- **R-10 Without JavaScript.** In browsers with Invoker Commands, the same markup opens (`command="show-modal"`), closes with Escape and the close button (`<form method="dialog">`), closes on the backdrop where `closedby` is supported, is placed and styled as with the script, and the page does not scroll (except by touch in iOS Safari, which needs the script). Known gaps without the script: no closing transition; WebKit returns focus to nothing, because a clicked button never took focus. The mobile nav without the script: links to other pages work; a link to this page leaves the menu open, and it does not close when the window grows.
- **R-11 Links close it (mobile nav).** Following a link in the menu closes it with reason `navigate`, also when a client-side router (Next.js, Astro view transitions) keeps the page. If the URL changed while the menu was open, the page is left at the top rather than scrolled back to the old offset. A link opened elsewhere (modifier keys, `target="_blank"`, `download`) leaves it open. Tested with a `history.pushState` stand-in for a router, not yet in a Next.js app (O-07).
- **R-12 In-page links land.** A link to a fragment of the current page closes the menu, lets the page come back to where it was, then follows the link, so the browser scrolls to the target and Tab starts there.
- **R-13 Closes when the window grows.** `data-sf-close-at="<media query>"` closes it (reason `api`) when the query starts to match, for example once the desktop layout applies. Already closed: nothing happens. An invalid query never matches, so it never closes the menu.
- **R-14 Focus and inertness.** No hand-set `inert`. While the menu is open nothing behind it can get focus, including the skip link (david-krapka WEB-002, Kultomat WEB-001). On close, Escape, the close button, the backdrop, R-13 and a link to another page return focus to the toggle (R-07; after a router changed the page, without scrolling to it). An in-page link moves it to the link's target (R-12). If the browser loads a new page, that page decides. Once closed, the skip link works as usual.
- **R-15 Fixed bars do not cover focus.** `--sf-fixed-top` and `--sf-fixed-bottom` set `scroll-padding` on the root, so Tab and in-page links keep focused controls and targets clear of fixed bars (Systerna WEB-001). It is in `@layer subfloor`, so a project's own `scroll-padding` wins; the playground page says to set the tokens instead. WebKit ignores `scroll-padding` when Tab scrolls, so the core's `keepFocusClear()` scrolls a keyboard-focused control that still sits in the padding once more with `scrollIntoView({ block: 'nearest' })`, which WebKit honours (SUB-6). Every mobile nav turns it on; a page without one calls `keepFocusClear()`. It does nothing where the browser already got it right, inside an open modal dialog, or without padding. Proven on all five projects.
- **R-16 Never clipped (popover).** The panel is in the top layer: an `overflow` or `transform` on any ancestor of its button cannot clip it (Systerna's Impact list in the project panel).
- **R-17 Anchored and kept on screen.** It opens beside its button (`data-placement`: `bottom-start` by default, `bottom-end`, `top-start`, `top-end`) and flips to the other side where it would cross the viewport edge, by CSS anchor positioning without script (Systerna `useFitInside`). It keeps its natural width (up to `--sf-popover-max-width`), so at a side edge it lines up with the other end of its button instead of squeezing into the room left. Too tall for either side, it takes the room on one side (below first) and scrolls inside instead of running past the screen (owner, 2026-11-27). Limits: that shorter panel is at least 8rem tall, so where neither side has 8rem it can still overflow; and it is start-aligned first whatever `data-placement` asked (an end-aligned try follows), which keeps it on screen but not always on the asked side. Without anchor positioning (Safari before 26) it is a sheet along the bottom edge.
- **R-18 Closing.** An outside press and Escape close it; pressing its button again closes it without reopening. Escape (and a menu choice) give focus back to the button, also in Safari; an outside press leaves focus where the user pressed. No scroll lock, no inert page: it is not modal.
- **R-19 Menu keyboard (WAI-ARIA menu button).** Enter, Space, ↓ or a click open it with focus on the first item, ↑ on the last; ↓ ↑ wrap, Home End jump, typed letters move to the next matching item (a repeated letter cycles); Enter or Space choose; Escape closes and returns to the button; Tab closes and moves on. Disabled items (`aria-disabled="true"`) are skipped and cannot be chosen. A choice closes the menu (reason `select`), dispatches `sf:select` with the item's `data-value`, and links navigate. A menu opened before its script runs gets focus on its first item when the script starts, unless the user has moved focus away from the button (SUB-21).
- **R-20 State.** The button's `aria-expanded` follows the panel; `sf:open-change` fires once per change with a reason (`escape`, `outside`, `toggle`, `select`, `tab`, `api`); `data-state` is `open`, `closing` or `closed`; closing is recorded at the moment the panel closes (`beforetoggle`), not when the browser's queued `toggle` event arrives (SUB-15). Opening animates from `@starting-style`, closing with `allow-discrete` transitions; none under reduced motion. The React adapter reports only the user's changes, including opening it before React hydrates, as for dialogs (R-04, SUB-21).
- **R-21 Without JavaScript (popover).** The button opens and closes it (`popovertarget`), an outside press and Escape close it, and CSS places it beside the button. The menu's arrow keys, typeahead and `aria-expanded` need the script.
- **R-22 Snackbar on top, clear of bars.** It is in the top layer (`popover="manual"`) at the bottom centre, above fixed bars, the page and open dialogs, and keeps clear of `--sf-fixed-bottom` and `env(safe-area-inset-bottom)`.
- **R-23 Usable over a modal.** While a modal dialog is open, the core places the snackbar inside the topmost one (outside, the dialog makes it inert though it is drawn on top: Chromium, WebKit, Firefox, 2026-11-28) and moves it back as the dialog starts to close (so it never vanishes with it), also when a dialog opens or closes while the snackbar is shown.
- **R-24 Announced, never focused.** `role="status"` for `done` and `info`, `role="alert"` for `problem`; the visible words are there from the first frame (the snackbar appears at its final size) but hidden from screen readers, and a visually hidden copy in the live region gets them 100 ms later, so screen readers that ignore a region inserted with its text still read them (an alert is read at once). Focus never moves to the snackbar.
- **R-25 Time to read (WCAG 2.2.1).** `done` and `info` close after `timeout` (6 s by default), paused while the pointer is over the snackbar or focus is in it (a pause keeps the time left); a `problem` stays until closed.
- **R-26 Closing.** The × button closes it; Escape closes it while focus is in it and does not close the dialog around it; focus that was in it goes back to where it came from. One `sf:snackbar-close` per snackbar with the reason (`timeout`, `button`, `escape`, `replaced`, `api`); the React adapter's `onClose` gets all but `api`.
- **R-27 One at a time.** A new snackbar replaces the current one (`replaced`, removed at once, no overlapping fade) and starts its own time; one optional action button beside the message. No motion under reduced motion. Without JavaScript a server-rendered snackbar still shows, fixed at the bottom, without its close button.
- **R-28 Label, hint and error (form fields).** The label names the control; the hint, the error and the caller's own `aria-describedby` describe it. An error sets `aria-invalid="true"` and is `role="alert"`; in React it can appear later without a reload. An error already there when the page loads may not be announced on its own, but it still describes its control. Tested through roles and accessible descriptions, not with a real screen reader.
- **R-29 The same closed look (select).** The kit's box and caret in every browser, no browser arrow. A long value never runs under the caret: it wraps where `base-select` applies and is cut with an ellipsis elsewhere. The look does not depend on the order the stylesheets load in.
- **R-30 The open list.** In the kit's look where `appearance: base-select` is supported and the pointer is a mouse or trackpad (`(hover: hover) and (pointer: fine)`): below the select when it fits, options at least `--sf-touch-target` tall. Otherwise the browser's own list, or the phone's picker.
- **R-31 Still native.** Form submission and reset, `required`, autofill, the keyboard, `<optgroup>` and disabled options are the browser's own, with or without JavaScript (autofill is not tested).
- **R-32 Clear states.** Hover, keyboard focus, invalid and disabled are visible in light, dark and forced colours; an error never relies on colour alone (a mark before it, a thicker border). The control's border has at least 3:1 contrast, the hint and error at least 4.5:1.
- **R-33 Phones.** Controls are at least `--sf-touch-target` (44px) tall with text of at least 16px, whatever `--sf-field-font-size` says (iOS Safari zooms in on smaller text), and nothing is wider than a 320px screen.
- **R-34 One caret.** Always in Select, opt-in (`caret`) on Popover and Menu, hidden from assistive technology. It turns while open: a button's by `aria-expanded` (needs the script), a select's by `:open` (without it the caret stays still). No animation under reduced motion.
- **R-35 The right control (Segmented).** `Segmented` is a named group (`role="radiogroup"`) of native radio buttons, for a choice that changes the page in place or a form value. `SegmentedLinks` is a named row of links for choices that change the address: between pages in a `<nav>` with `aria-current="page"`, views of one page in a group with `aria-current="true"`. No tab roles.
- **R-36 Still native.** Arrow keys, form submission and reset, and disabled choices are the browser's own, with or without JavaScript. All of a choice can be pressed. The row adds no Tab stop of its own (Firefox makes one of a row that scrolls). In React, `Segmented` is part of a form only if it has a `name`; `renderLink` supports a router's link (tested with `next/link`). A choice made before React hydrates is kept and reported once, as for dialogs and popovers (R-04, R-20; also in Strict Mode); a controlled parent that keeps its value gets it back, as after any change.
- **R-37 Clear states.** Hover, keyboard focus, current and disabled are visible in light, dark and forced colours. The current choice has an edge with at least 3:1 contrast, not only a colour, and choosing another changes no widths. The focus ring is inside the choice, where a scrolling row cannot cut it, and stays after arrow keys in WebKit (with the script); a press shows none.
- **R-38 Narrow screens.** Choices are at least `--sf-touch-target` (44px) high and wide, with labels on one line. A row that does not fit scrolls sideways; it widens neither a flex, grid or block parent nor a 320px page.
- **R-39 Starts at its current choice.** When the page loads, a row scrolls so that its current choice is whole in view, and the page does not move, also in right-to-left rows. A row that shows it already, or has been scrolled before the script starts, stays where it is. When the current choice changes later, also from outside (a router, React state), the row follows it, even once scrolled; rendering again without a change does not scroll it. Plain script calls `enhanceSegmented` again after such a change. Without the script, only where `scroll-initial-target` is supported.
- **R-40 More to see.** A row fades (`--sf-segmented-fade`) only on a side that has more, by CSS scroll-driven animation; without support it scrolls without a fade. The fade works in the playground's and Next.js's minified CSS. Choosing animates nothing.
- **R-41 The project's light or dark.** Every default colour that is different in dark follows the page's `color-scheme`: the project's or user's choice wins over the device, `light dark` follows the device, and a dark section of a light page is dark (also tokens whose value is another token). So do an open dialog and its backdrop. A page that does not set `color-scheme` gets the light colours, and Subfloor never sets it. A project's own colours win. Browsers without `light-dark()` follow the device. Tested on all five projects and in a Next.js production build (Chromium); no browser here lacks `light-dark()`, so a unit test compares that list of colours instead.
- **R-42 Real elements (Button).** `Button` is always a `<button>`, with `type="button"` unless it is given another type or, in Astro, `busyOnSubmit` (then `submit`). `ButtonLink` is always an `<a>`; in React, `renderLink` supports a router's link from a client component (tested with `next/link`).
- **R-43 Busy.** A busy button keeps focus and has `aria-busy` and `aria-disabled`, never `disabled`. The core blocks the mouse, Enter and Space, Enter in a field of its form, and `requestSubmit()` with it or without a submitter (also for a button outside its form), in React, Astro and plain HTML. Other buttons of the form still work, and links and a project's own busy buttons are left alone. Quick real presses run the work once, for a click and a React form action (also in a Next.js production build and Strict Mode); several scripted presses before React has rendered can still get through.
- **R-44 Label and spinner.** A `busyLabel` replaces the label without changing the size, and is the name while busy. Without one, the name and size stay and a spinner shows; the docs recommend a label. The spinner does not turn under reduced motion. Label changes have not been tried with a screen reader.
- **R-45 Forms the browser sends (Astro and plain HTML).** `busyOnSubmit` makes the pressed button (with Enter in a field, the form's default one) busy, and its value is still sent. It is usable again when the browser shows a kept page again (`pageshow`, sent by hand in the test), or after 10 seconds (can be changed) if the page stays. A timer from an earlier submit never ends a newer busy state: after `setButtonBusy(button, true)`, only the script ends it. A submit that script cancels and a `method="dialog"` form do not make it busy.
- **R-46 Loading link.** `pending`, or a `data-sf-pending` marker inside the link (for `useLinkStatus` in `next/link`), shows the spinner. Its name and size stay, and its clicks are never blocked.
- **R-47 Look.** `secondary` (default), `primary`, `quiet` and `danger`. Hover, pressed, focus, disabled and busy have their own look, in light, dark and forced colours. At rest, hovered and pressed, words have at least 4.5:1 contrast (not when disabled); at rest, edges (except `quiet`) have at least 3:1. Buttons are at least `--sf-touch-target` (44px) high and wide and fit a 320px page. A tight row or grid does not squeeze a label, and a word too long for its place breaks (see the limit below). An icon-only button or link needs an `aria-label`, which its TypeScript types require.
- **R-48 Widths that change later (Segmented).** When the choices' widths change after a row was placed (R-39), as when a web font arrives late, its current choice is still whole in view, also in right-to-left rows and after a choice that changed from outside, and the page does not move. A row that was scrolled in the meantime stays where it is. The script does this; without it, only `scroll-initial-target` may. Tested with a late font that is wider and one that is narrower than the fallback.

## Data and trust boundaries

No data is stored and nothing runs on a server. The packages run in the consuming project's pages; `@subfloor/core` has no runtime dependencies. Supply chain: Dependabot, pinned dev dependencies, pnpm's `allowBuilds` list, and publishing only by the owner ([runbook](runbook.md)).

## Technical approach

- pnpm workspaces; TypeScript 6.0.x; tsup builds `@subfloor/core` and `@subfloor/react` to ESM with types; `@subfloor/astro` ships `.astro` source. Changesets with the three packages versioned together (`fixed`). **Decided** (owner's brief, 2026-11-27).
- One behaviour for Modal, Sidepanel and Sheet: a native modal `<dialog>` with `data-placement` = `center`, `start`, `end` or `bottom`. **Decided** ([0001](decisions/0001-one-native-dialog.md)).
- The React package is one client module (`'use client'` banner) so it works in the Next.js App Router; the dialog renders closed on the server. Invoker Commands attributes are typed for React by `src/invokers.ts`.
- CSS: a project imports `base.css` (tokens and page-level rules) once; each React and Astro component imports its own `styles/<component>.css`, so a page gets only the styles it uses. `components.css` (everything) and `tokens.css` stay for plain-script use. Optional `tailwind.css` (`@theme inline` mapping and the layer order `theme, base, subfloor, components, utilities`). **Decided** ([0006](decisions/0006-base-css-and-per-component-css.md), owner, 2026-11-28); verified in the Next.js App Router by `apps/next-fixture`.
- Browser support: Safari/iOS 17.4+, last two versions of Chromium and Firefox. **Assumption** (owner accepted it as a default, 2026-11-27; not checked against the consuming projects' audiences).
- Tests: Vitest for the scroll lock and `eject`; Playwright for everything a browser decides (D-03).

### Decision log

- D-01 Profile MVP, Standard CI, recipes `ci-strategy`, `playwright-e2e`, `claude-pr-review`; legal and scalability planning declined. Owner, 2026-11-27.
- D-02 Plan and research summary approved; prefix `sf`, MIT, Node 26 for the repo, drag-to-close for sheets deferred. Owner, 2026-11-27 (defaults stated in the plan, not objected to). On 2026-11-30 the owner asked for drag-to-close by touch, on by default on mobile (SUB-13; scope not agreed yet).
- D-03 Dialog behaviour is tested in real browsers only; jsdom lacks `showModal`. Agent, 2026-11-27.
- D-04 Records [0001](decisions/0001-one-native-dialog.md), [0002](decisions/0002-scroll-lock.md), [0003](decisions/0003-native-focus-containment.md). Agent, 2026-11-27; for the owner's review.
- D-05 Record [0004](decisions/0004-native-popover-and-anchor-positioning.md): native popover and CSS anchor positioning for panels and menus. Scope approved by the owner, 2026-11-27.
- D-07 Record [0006](decisions/0006-base-css-and-per-component-css.md): base CSS once, component CSS brought by each component. Agreed with the owner, 2026-11-28.
- D-06 Record [0005](decisions/0005-toast-in-the-top-layer-inside-the-open-modal.md): snackbar in the top layer, inside the open modal dialog. Scope approved by the owner, 2026-11-28.
- D-08 Record [0007](decisions/0007-native-select-styled-where-supported.md): native select, its open list styled where supported. Scope approved by the owner, 2026-11-29.
- D-09 Record [0008](decisions/0008-segmented-as-radio-buttons-or-links.md): Segmented as native radio buttons or links, instead of Tabs. Scope approved by the owner, 2026-11-29.
- D-10 Record [0009](decisions/0009-sidepanel-and-snackbar-names.md): Drawer renamed to Sidepanel, Toast to Snackbar. Owner, 2026-11-29.
- D-11 Record [0010](decisions/0010-colours-follow-color-scheme.md): the colours follow the page's `color-scheme`. Proposed to the owner, who answered "yes SUB-22 first", 2026-11-29.
- D-12 Record [0011](decisions/0011-button-and-buttonlink.md): Button and ButtonLink as native elements, busy without `disabled`. Scope approved by the owner, 2026-11-30.

## Known limitations and risks

- Button: without JavaScript, nothing blocks repeat presses; a React `onClick` cannot run before hydration; `form.submit()` skips the `submit` event, so it cannot be blocked. Servers must still handle duplicates safely, for example from two tabs. In a parent grid with an automatic column, a word longer than the parent can make the button wider than it. Playwright's WebKit does not apply forced colours, and no test came back to a page the browser had really kept (R-45).
- Light and dark: a project with a dark theme that does not set `color-scheme` gets light colours (R-41). In a browser without `light-dark()` (Safari before 17.5, so 17.4 in our support floor; C-07), the colours follow the device, not the project's choice; that list has not been tried in such a browser.
- Segmented: without JavaScript, WebKit shows no focus ring after an arrow key, and a long row starts at its beginning except where `scroll-initial-target` is supported. WebKit does not wrap at the ends of a radio group. Support was probed in Playwright's builds (2026-11-29), not in released browsers.
- A React dialog opened before hydration makes React log a hydration mismatch in development: the browser added `open` to the `<dialog>`. React leaves the attribute as it is, and the dialog works (seen in `next dev`, SUB-21). `suppressHydrationWarning` would hide it, but also real mismatches on that element, so it is not set. **Decided** (owner, 2026-11-29).
- Select: the open list is the browser's own in Firefox, on phones and wherever `appearance: base-select` is missing (R-30). Support was probed in Playwright's builds (2026-11-29), not in the released Safari.

- Firefox: after a modal's last control, Tab moves focus to the document itself (the body) before it wraps back into the dialog, where Chromium and WebKit pass through the browser's own UI. No control behind the dialog gets focus, so R-07 holds (decision 0003). Firefox on macOS has overlay scrollbars, so R-02 is skipped there as in macOS WebKit.
- WebKit (Safari) ignores `scroll-padding` when Tab moves focus to a control: it scrolls the control only to the viewport edge, under a fixed bar. With the script, `keepFocusClear()` corrects it a frame later, or by a timer (100 and 300 ms) where no frame comes, as in headless WebKit on Linux (R-15, SUB-6), so a WebKit user may see a second short scroll. Without JavaScript the gap remains in WebKit. Safari's Tab reaches only form fields unless the user turns on full keyboard access.
- The `navigate` close cannot tell a full page load from a client-side route before the URL changes. A router that changes the URL after the closing transition (slow data loading) gets the old offset back and then has to scroll to the top itself; Next.js is expected to (O-07).
- Playwright WebKit is not iOS Safari. The phone tests prove the body is pinned (the page cannot move even by script) and the offset is restored, which is what stops iOS touch scrolling, but no test drives a real finger in iOS Safari. Mobile Chromium runs a real touch scroll gesture. The manual phone check is in [design/README.md](design/README.md#manual-check-on-a-phone).
- On macOS, WebKit keeps overlay scrollbars even when styled, so R-02 is skipped there and proven in Chromium (and in WebKit on Linux CI if it shows classic scrollbars).
- Global element styles in a project (`button { … }`) override the kit's parts, because unlayered CSS beats `@layer subfloor`. That is intended (R-09) but surprising; [consumer-rules.md](consumer-rules.md) says to scope them.
- The playground imports the packages' `dist/`, so `pnpm typecheck` and `pnpm test:e2e` build first.

## Planning and open questions

- Is the `@subfloor` npm scope free? `@subfloor/core` does not exist on npm (checked 2026-11-27); the organisation itself was not checked. Owner.
- Declined at setup (2026-11-27): legal planning, scalability and cost planning.

## Design

Approved interaction rules and the manual phone check are in [design/README.md](design/README.md).
