---
'@subfloor/core': minor
'@subfloor/react': minor
'@subfloor/astro': minor
---

**Upgrade note: if your project has a dark theme and uses Subfloor's default colours, set `color-scheme` to match what the page shows. Otherwise, they now stay light, also on a dark device.** For example, use `:root { color-scheme: light dark }` to follow the device, and `:root[data-theme='dark'] { color-scheme: dark }` (and the same for light) for the user's choice. Subfloor does not set it for you.

The default colours now follow the page's `color-scheme` instead of only the device (R-41, decision 0010).

- They follow a project's own light or dark choice, also in a dark section of a light page. With `color-scheme: light dark`, they follow the device as before. Colours you set yourself still win.
- Browsers without `light-dark()` (Safari before 17.5, Chrome before 123, Firefox before 120) keep following the device.
