---
'@subfloor/core': minor
'@subfloor/react': minor
'@subfloor/astro': minor
---

New: `ThemeMenu`, the user's choice of light, dark or the device's theme (R-76 to R-80, decision 0020). No breaking change.

- An icon button that opens a menu of the three choices. It shows the current choice's icon and marks it in the menu. React: `ThemeMenu` from `@subfloor/react`. Astro: `@subfloor/astro/ThemeMenu.astro`. Labels are props, English by default.
- The choice is stored in `localStorage` (`sf-theme`, or your own key with `storageKey`) and set on `<html>` as `data-theme` and `color-scheme`, so the kit's colours follow it. "System" removes both the key and `data-theme`, and lets the device decide.
- Put `themeScript()` from `@subfloor/core` first in `<head>`, so a stored choice applies before the page is drawn. In Next.js, also add `suppressHydrationWarning` to `<html>`.
- `@subfloor/core` also exports `getThemeChoice`, `setThemeChoice`, `syncTheme` and the event `sf:theme-change`, for a settings row such as `Segmented` that stays in step with the menu and other tabs.
- Menu items can now be `role="menuitemradio"` buttons with `aria-checked`, drawn with a check mark. Such a menu opens on its checked item.
