---
'@subfloor/core': minor
'@subfloor/react': minor
'@subfloor/astro': minor
---

Swipe a sheet down to close it (R-49 to R-52, decision 0012). **On by default** for bottom sheets on devices mainly used by touch (`(pointer: coarse)`).

- The sheet is swiped by its header, which shows a bar and is a little taller there. Existing sheets need no new markup. Past 100px (or half of a shorter sheet), or with a quick flick, it closes from where it was let go. Otherwise it goes back. The content only scrolls. Without JavaScript there is no bar and no swipe.
- New close reason `swipe` in `DialogCloseReason`, `sf:open-change` and `onOpenChange`. Code that handles every reason needs it too.
- Turn it off for one sheet with `swipeToClose={false}` on React and Astro `Dialog` and `Sidepanel`, or `data-swipe="off"` in plain HTML.
- New tokens `--sf-sheet-bar-width`, `--sf-sheet-bar-height`, `--sf-sheet-bar-offset` and `--sf-sheet-bar-color`. A project that sets its own `padding` on a sheet's header must leave room for the bar.
- If your project has its own drag handle on a Subfloor sheet, remove it.
- `subfloor eject` for the dialog, mobile nav, popover and menu also copies `sheet-swipe.ts`.
