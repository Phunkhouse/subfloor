# 0020. A theme menu that stores the choice in the browser

Date: 2026-12-02  
Status: accepted (scope approved by the owner, 2026-12-02: "Approve, build it")

## Context

SPEC names the theme menu among the parts rebuilt in almost every project. A read-only look at the owner's projects on 2026-12-02:

- Santana, Moneyverse and Kultomat offer the same three choices: the device's, light and dark. They set `data-theme` on `<html>`.
- Santana and Moneyverse store the choice in `localStorage`, remove the key for the device's choice, and apply it with an inline script before the first paint, so the page never flashes in the other theme.
- The controls differ: Santana's are radio cards in its settings, Moneyverse's a segmented row in its settings and a toggle in its top bar, and Kultomat's a button in its bar that steps through the three plus a segmented row in its phone menu. None uses a dropdown.

So the part that repeats is the storing and applying, more than the control. Decision [0010](0010-colours-follow-color-scheme.md) made the kit's colours follow `color-scheme` and kept storing a choice out of scope.

## Decision

- A core module (`theme.ts`): `getThemeChoice`, `setThemeChoice`, `themeScript` (a string for the first inline script in `<head>`), `syncTheme` (other tabs, by the `storage` event) and the event `sf:theme-change` on `document`.
- A choice sets on `<html>`: for `light` and `dark`, `data-theme` and the same `color-scheme`; for `system`, no `data-theme` and `color-scheme: light dark`. The page reads the choice from `data-theme`.
- Stored in `localStorage` (default key `sf-theme`, or the project's own). `system` removes the key. Where storage is blocked, the choice holds on the page.
- `ThemeMenu` in React and Astro: the kit's quiet icon Button, showing the current choice's icon by CSS from `data-theme`, that opens the kit's Menu with three `menuitemradio` items. Menu gains `menuitemradio` items with a check mark for every menu.
- A settings row is the existing `Segmented` with the same functions, shown on the playground page, not a new component.

## Alternatives considered

- Not storing the choice, as SPEC first said: the component would do half the job, and every project would write the storage and the early script again.
- A cookie, so the server could render the right theme: the kit has no server part, and none of the projects does this.
- A button that steps through the three choices, as Kultomat's: it hides the choices and the one after the next.
- Santana's picture cards: they belong to a project's design.
- Only `data-theme`, with the project's CSS setting `color-scheme` from it: one more step for every project, and the kit's colours would not follow the choice without it.

## Consequences

- The kit now sets `color-scheme`, but only on a page that uses `themeScript` or the theme menu. Pages without them are as in 0010.
- In Next.js, `<html>` needs `suppressHydrationWarning`, as the script changes it before React hydrates.
- The server renders the menu without a marked choice; the script marks it. The button's icon is right before any script runs.
- A project that sets `data-theme` itself, such as Santana with the device's resolved theme, should leave it to this module.
- A menu in a sticky top bar can show SUB-37 (the page scrolls as a menu opens near the top).
