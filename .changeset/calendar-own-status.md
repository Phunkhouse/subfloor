---
'@subfloor/core': minor
'@subfloor/react': minor
'@subfloor/astro': minor
---

Calendar: leave out its chosen-days line and its Clear button (SUB-98). `status={false}` (`data-status="off"`) hides the line under the days that says what is chosen, and `clear={false}` (`data-clear="off"`) the Clear button, for a page that says the choice beside its own buttons and offers its own clear, as a picker's footer beside Apply does. The page then announces the choice in its own live region. The error under the days stays. Unset, nothing changes.
