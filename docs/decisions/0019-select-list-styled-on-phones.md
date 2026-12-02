# 0019. The select's own list on phones too

Date: 2026-12-02  
Status: accepted (approved by the owner, 2026-12-02)

## Context

Decision [0007](0007-native-select-styled-where-supported.md) styled the open list of `Select` with `appearance: base-select` only with a mouse or trackpad (`(hover: hover) and (pointer: fine)`), so that phones kept their own picker. The owner saw iOS's own picker on an iPhone and wants the kit's list on phones too (2026-12-02), as with the date and time fields (0015, 0017).

Chrome has supported `base-select` since 135, also on Android; WebKit lists it in Safari 27.0. Firefox does not support it.

## Decision

- The open list gets the kit's look wherever the browser supports `appearance: base-select`, whatever the pointer. On a phone it opens as a popover below the select, or above it where there is no room, like on a computer.
- An option is highlighted on hover only where the device can hover (`(hover: hover)`), so a tapped or scrolled option does not keep it. Focus still highlights it.
- Everything else in 0007 stays: a native `<select>`, no script, the browser's own list where `base-select` is missing.

## Alternatives considered

- The list in a sheet at the bottom of the screen, as the date and time fields have on phones: also CSS only, but a larger change to the look; the owner chose the popover.
- The kit's own list with a script (a listbox over the select): the same list in Firefox too, but script for what the platform does; still the later component named in 0007.

## Consequences

- Phones with `base-select` lose their own picker; the owner checks the list on an iPhone.
- Firefox on Android, and Safari before 27, keep their picker.
- A long list scrolls inside the popover (`--sf-popover-max-height`).
