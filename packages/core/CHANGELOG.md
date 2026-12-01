# @subfloor/core

## 0.1.0

First release. All `@subfloor/*` packages have the same version.

- The behaviour of all components, for React, Astro and plain HTML, without runtime dependencies.
- `base.css` (tokens and page-level rules), `styles/*.css` for each component, `components.css` with all of them, `tokens.css`, and `tailwind.css` for Tailwind v4.
- `--sf-*` tokens. The default colours follow the page's `color-scheme`. Without it, they stay light.
- `keepFocusClear()`: keeps the focused control clear of fixed bars.
- `subfloor eject <component>`: copies a component's source into a project.

Known limits are in the [specification](https://github.com/Phunkhouse/subfloor/blob/main/docs/SPEC.md). `TextField type="time"` uses the browser's own picker. It is planned to be replaced by a `TimeField`, which will be a breaking change.
