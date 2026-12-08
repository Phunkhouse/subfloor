---
'@subfloor/core': minor
'@subfloor/react': minor
'@subfloor/astro': minor
---

Disclosure (SUB-66): a section that its summary shows or hides, on native `<details>` and `<summary>`, from React and Astro. `title`, `titleAs` (`span` by default, or `h2` to `h6`, inside the summary), `count` (a `Count`, part of the summary's name) and `name` (one open at a time); React adds `open`, `defaultOpen` and `onOpenChange`, and reports a press made before it hydrated. The kit's marker replaces the browser's: it points to the end of the line while closed and down while open, also right to left. The summary is at least `--sf-touch-target` tall, with a hover tint and a focus ring after keys only. It works without JavaScript. In plain HTML: `<details class="sf-disclosure">`, `<summary class="sf-disclosure__summary">` holding `.sf-disclosure__title` (with an optional `.sf-count.sf-disclosure__count`), then `.sf-disclosure__body`. New tokens: `--sf-disclosure-padding`, `--sf-disclosure-gap`, `--sf-disclosure-title-weight`, `--sf-disclosure-marker-size`, `--sf-disclosure-marker-color`, `--sf-disclosure-body-gap`, `--sf-disclosure-body-indent`, `--sf-radius-disclosure`. `subfloor eject disclosure` copies it.
