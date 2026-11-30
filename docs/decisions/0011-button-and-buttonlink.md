# 0011. Button and ButtonLink as native elements, busy without `disabled`

Date: 2026-11-30  
Status: accepted (the owner's idea, 2026-11-29; scope approved by the owner, 2026-11-30; SUB-23)

## Context

A read-only survey of the owner's projects (2026-11-29) found a Button with `busy` in Systerna, Santana and Moneyverse. Moneyverse's does not set `aria-disabled`. Kultomat disables buttons while they work, and shows on its links that a page is loading. In a test on all five Playwright projects, a focused button lost focus to the page when it became `disabled` and kept it with `aria-disabled`. The owner asked for Button and Link components that are basically a layer on the normal `<button>`, prepared for loading.

## Decision

- **Two components.** `Button` is always a `<button>` (`type="button"` by default) and `ButtonLink` always an `<a>`. Ordinary text links stay with each project.
- **Busy is `aria-busy` and `aria-disabled`, never `disabled`.** The button keeps focus, and its name and value are still sent. Neither attribute blocks anything, so the core does:
  - It blocks `click` and `submit` in the capture phase on the window, before the page's listeners and React's (which the Next.js App Router puts on the document). A press in a form is a click, but `requestSubmit()` is not, so both are needed.
  - A submit without a submitter is blocked if the form has a busy Subfloor submit button, found by its `form`, as it may be outside the form.
  - Only `button.sf-button[aria-busy="true"]` counts: never a link, or a project's own busy button.
- **`busyOnSubmit` only for forms the browser sends** (Astro and plain HTML). It is set when the `submit` event has passed the page's listeners and none cancelled it, so a form handled by script does not become busy with nothing to end it. It ends when the browser shows a kept page again (`pageshow`), and after 10 seconds (can be changed) if the page stays, as with a download. Forms handled by script use `busy` or `setButtonBusy()`.
- **The idle and busy content share one grid cell**, always both laid out, so the size cannot change. With a `busyLabel`, only the visible one is the name. Without one, the label is transparent, not hidden, and is still the name.
- **A loading link is never blocked**: the user can choose another page, or the same one again. Next.js knows that a link is loading only inside it (`useLinkStatus`), so a marker there (`data-sf-pending`) works like `pending`, by CSS.

## Alternatives considered

- One component that is a button or a link by its props: the two differ in keyboard use, states and what "busy" means.
- `disabled` while busy: loses focus (above), and a disabled button's value is not sent.
- Blocking in the React component only: Astro and plain HTML would need their own version, and it would not stop `requestSubmit()`.
- Blocking clicks only: `requestSubmit()` still submitted the form on all five projects (prototype, 2026-11-30).
- Flex labels, an explicit `min-width`, `overflow-wrap: anywhere` or `min-width: fit-content`: each squeezed a short label in a tight row or grid, or let a long word spill out, in at least one engine. Block labels in one `100%` column, with the 44px minimum on a `::before`, did neither.

## Consequences

- Without JavaScript a button is a plain button: nothing blocks repeat presses. A React `onClick` also cannot run before hydration.
- `form.submit()` sends no `submit` event, so it cannot be blocked. **Servers must still handle duplicates safely**, for example from two tabs.
- A listener that a project adds to the window in the capture phase before the core starts still sees the events.
- A busy button's own click listeners and `onClick` do not run.
- `setButtonBusy()` takes over from `busyOnSubmit`, so nothing but the script ends the state it sets. `setButtonBusy(button, false)` removes `aria-disabled`, also one the project set itself; React's `busy` gives back the `aria-disabled` passed to it.
- A long `busyLabel` makes the button wider all the time.
- In a parent grid with an automatic column (`auto`, or no columns set), a word longer than the parent can make the button wider than it. `minmax(0, 1fr)` on the parent should avoid that (not tested).
