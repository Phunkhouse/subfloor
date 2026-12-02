---
'@subfloor/core': patch
---

`@subfloor/core` now includes `consumer-rules.md`, the rules for projects that use Subfloor, matching the installed version. Point to `node_modules/@subfloor/core/consumer-rules.md` from a project's `AGENTS.md` instead of pasting the rules. They also warn about a global reset such as `* { padding: 0; margin: 0 }` (the one `create-next-app` writes), which takes the padding off buttons and the margins that centre a dialog.
