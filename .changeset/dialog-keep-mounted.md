---
'@subfloor/react': minor
---

`keepMounted` on `Dialog`, `Modal` and `Sidepanel` (SUB-58). `true` by default, as before: a closed dialog keeps its contents in the page, hidden. With `keepMounted={false}` the body and the footer are rendered only while the dialog is open or closing, also on the server, so text locators and component tests do not find a closed dialog's text, and reopening starts fresh. The header stays. It needs JavaScript: a dialog opened before React hydrates gets its contents when React does.
