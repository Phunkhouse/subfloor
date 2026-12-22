---
'@subfloor/react': patch
---

A `Calendar` whose `mode` changes in place, from one day to a range or back, works (SUB-120). Before, `onValueChange` still gave the old kind of value and a range's last day stayed empty in the form. It now starts anew with its `value` or `defaultValue`, as with `key={mode}`, which is no longer needed.
