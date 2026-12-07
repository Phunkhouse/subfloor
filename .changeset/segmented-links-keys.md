---
'@subfloor/react': minor
---

`SegmentedLinks` keeps each link's element when a link before it comes or goes (SUB-68). Links are keyed by their address (or by a new optional `key` on a link) instead of their position, so a link that only some visitors get can simply be left out of `links`: the press on the next one is no longer lost. Two links with the same address and no `key` keep the position, as before. A project that always passed such a link and rendered nothing for it in `renderLink` can drop that.
