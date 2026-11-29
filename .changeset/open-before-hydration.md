---
'@subfloor/core': patch
'@subfloor/react': patch
'@subfloor/astro': patch
---

Components opened before React hydrates (R-04, R-19, R-20).

- React `Dialog` (so `Modal`, `Sidepanel` and `MobileNav`) and `Popover`: opened before React hydrated, they stay open, and `onOpenChange(true)` is called once when React takes over. Closing them is then reported as usual, and a controlled parent can close them. Before, neither change was reported, and setting `open` to `false` did not close them. Nothing is reported if React already wanted it open, or if it was closed again before React hydrated. **Your `onOpenChange` can now get a `true` right after the page loads.**
- React Strict Mode (development) no longer closes a component opened before React hydrated. The behaviour is now removed just after the component unmounts, not during it.
- Core `createMenu`: on a menu that is already open, focus moves to the first item if it is still on the menu's button or nowhere in particular.
