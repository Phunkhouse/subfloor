---
'@subfloor/core': minor
'@subfloor/react': minor
'@subfloor/astro': minor
---

A `Disclosure` can have your own summary (SUB-90): the `summary` slot in Astro or the `summary` prop in React replaces the title with your contents, such as a picture, a heading (class `sf-disclosure__title`), a date and a `ButtonLook`, in a row that wraps (`sf-disclosure__content` in plain HTML). The summary stays the one control, with the marker, the touch target and the focus ring; nothing inside it may be pressed or focused. A `ButtonLook` inside any `<summary>` now follows its hover and press, also in a `<details>` of your own. New token `--sf-disclosure-content-weight` (`400`) for the summary's plain words. In React, `DisclosureProps` takes either `title` (with `titleAs` and `count`) or `summary`. Replace a bare `<details>` strip of your own with it.

Also fixed: a `ButtonLook` rendered in a Next.js server component no longer loads every component's CSS. It was built into `@subfloor/react`'s index instead of its own module, so the page loaded the index with all of them; now it brings only `button.css`.
