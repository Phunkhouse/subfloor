---
'@subfloor/core': minor
---

Tag and Count draw their edge inside the box (SUB-60). The edge seen in forced colours and on an outlined tag is now an outline inside the corners instead of a border around them, so it adds nothing to the size: a tag's size is its contents plus `--sf-tag-padding`, a count wider than one digit its digits plus `--sf-count-padding` on each side. **Upgrade:** tags and counts wider than one digit come out 2px smaller in each direction they grew. A project that took the edge out of its padding (`calc(… - 1px)`) puts that pixel back. No token, class or prop changes.
