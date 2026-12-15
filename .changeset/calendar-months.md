---
'@subfloor/core': minor
'@subfloor/react': minor
'@subfloor/astro': minor
---

Calendar: more than one month at once (SUB-97). `months={2}` (`data-months`, up to 3) shows that many months, each with its own title, side by side where there is room and under each other where not. One range, one `maxSpan` and one keyboard run across them: the arrow keys go from one month into the next, and Previous, Next, Page Up and Page Down move them all by a month. New token `--sf-calendar-month-gap`. Not with `weeks`; the date field keeps one month. A Calendar's column now shrinks with its container (`grid-template-columns: minmax(0, 1fr)`), which is what lets the months wrap; one month looks as before.

Also, a range's first and last day are now round only where the range starts and ends, and square on the side where it goes on, so they join the days between (mirrored right to left; a range of one day stays round).
