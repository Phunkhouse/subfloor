---
'@subfloor/core': minor
'@subfloor/react': minor
'@subfloor/astro': minor
---

The colours follow the page's `color-scheme` (R-41, decision 0010).

- The default colours now follow a project's own light or dark choice instead of only the device, also in a dark section of a light page. With `color-scheme: light dark`, they follow the device as before. Colours you set yourself still win.
- **If your project has a dark theme, set `color-scheme` to match what it shows**, for example `:root { color-scheme: light dark }` to follow the device, and `:root[data-theme='dark'] { color-scheme: dark }` (and the same for light) for the user's choice. A page that does not set it now gets the light colours, also on a dark device. Subfloor does not set it for you.
- Browsers without `light-dark()` keep following the device.
