---
'@subfloor/core': minor
'@subfloor/react': minor
'@subfloor/astro': minor
---

Button and ButtonLink (R-42 to R-47, decision 0011).

- React `Button` (`variant`, `busy`, `busyLabel`, `iconOnly`, and the native props; `type="button"` by default) and `ButtonLink` (`variant`, `pending`, `iconOnly`, `renderLink`); Astro `Button.astro` (also `busyOnSubmit`) and `ButtonLink.astro`. `iconOnly` requires an `aria-label`.
- A busy button keeps focus. The core blocks its presses and its form's submits, but not `form.submit()`. Nothing is blocked without JavaScript, so servers must still handle duplicates safely.
- `busyOnSubmit` is for a form the browser sends: the pressed button becomes busy, and its value is still sent. It is usable again when the browser shows a kept page again, or after 10 seconds (can be changed). A form handled by script uses `busy` or `setButtonBusy()`.
- A loading `ButtonLink` shows it and is never blocked. Inside `next/link`, render `<span data-sf-pending hidden />` while `useLinkStatus()` is pending.
- Core: `initButtons()`, `setButtonBusy(button, busy)` and `BUSY_ON_SUBMIT_TIMEOUT`. The React and Astro `Button` start it; plain HTML calls `initButtons()` once.
- CSS: `styles/button.css`, also in `components.css`. Markup: `sf-button`, `sf-button__label`, `sf-button__busy`, `sf-button__spinner`, `sf-button__busy-label`, `data-variant`, `data-icon-only`, `data-sf-busy-on-submit`, `data-sf-pending`. New tokens `--sf-button-bg`, `--sf-button-color`, `--sf-button-border-color`, `--sf-button-primary-bg`, `--sf-button-primary-color`, `--sf-button-weight`, `--sf-button-padding`, `--sf-button-gap`, `--sf-button-spinner-size`, `--sf-button-spin-duration`, `--sf-radius-button`.
- `subfloor eject button` (alias `button-link`) copies both components.
