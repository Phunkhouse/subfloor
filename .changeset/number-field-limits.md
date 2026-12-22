---
'@subfloor/core': patch
'@subfloor/react': patch
'@subfloor/astro': patch
---

NumberField keeps to its limits and its form (SUB-112):

- A number out of range is no longer rounded into it when the field is left: 20.4 with `max` 20 and no decimals stayed on the page as a valid 20, and was sent.
- New `min`, `max`, `step`, `locale`, `decimals`, messages, `disabled` and `error` apply to a mounted field at once. In React they were ignored until it was mounted again.
- A form reset checks the number it puts back, so an old error no longer blocks the form.
- Page Up and Page Down take a number out of range to the nearer end first (21 with `max` 20 gives 20, not 11).
- Very large numbers no longer show as `NaN`, and very small steps such as `0.0000001` work.

`subfloor eject number-field`: the copy has an attribute of its own, `data-sf-number-ejected`, so its script leaves the installed NumberFields alone (SUB-118). In a copy you already have, make that change by hand if both are on one page: see "Upgrading Subfloor" in the consumer rules.
