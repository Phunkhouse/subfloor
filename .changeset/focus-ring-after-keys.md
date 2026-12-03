---
'@subfloor/core': minor
'@subfloor/react': minor
'@subfloor/astro': minor
---

Focus rings show after a key, not after a tap or click (SUB-50). iOS Safari and WebKit count a focus moved by script after a tap as `:focus-visible`, so rings showed for touch users on a dialog's first control when it opened, on the opener when it closed, and on a snackbar's close button after `then: 'stay'`. The core now keeps the last input on `<html>` as `data-sf-input` (`pointer` or `keyboard`; only navigation keys count, not typing in a text field), and the kit's parts show no ring after a press, the browser's own included. Text fields keep theirs. New exports: `trackInput()`, `lastInput()` and the type `InputKind`; dialogs, popovers, menus and the snackbar start the tracking. A project's own rings can follow the same attribute (see `consumer-rules.md`).
