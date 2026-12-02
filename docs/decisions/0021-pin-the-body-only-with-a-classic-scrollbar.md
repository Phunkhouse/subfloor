# 0021. Scroll lock: pin the body only where a classic scrollbar needs its track

Date: 2026-12-02  
Status: accepted (the owner asked to plan and do it, 2026-12-02: "Plan it and do it now"); replaces [0002](0002-scroll-lock.md)

## Context

Decision 0002 locked the page behind a modal with `overflow: hidden` on the root and, for iOS Safari's touch scrolling, by pinning the body (`position: fixed; top: -scrollY`). It said to revisit the pinning once iOS Safari honours `overflow: hidden` on the root for touch.

The owner saw the page jump to the top and back for a moment when a modal opened on an iPhone (SUB-49). Measured in Safari on the iOS 27.0 simulator, opening the Modal from 1164px down the docs home page:

- Two frames (110 and 158 ms) drew the page 1164px too low: the body was already pinned and the document's scroll position was 0, while Safari's own scroll position (`visualViewport.offsetTop` −1164) had not caught up.
- Then Safari grew its toolbar (`innerHeight` 754 → 714), as the page was now "at the top".

On a test page there with only `html:has(dialog:modal) { overflow: hidden }`, opening a modal moved nothing, and swipes on the backdrop and on the dialog did not scroll the page (`scrollY` stayed 1570).

## Decision

- CSS stays as it was: `:root:has(dialog[data-sf-dialog]:modal) { overflow: hidden }`. `lockScroll()` also sets `overflow: hidden` on the root, for overlays that are not a dialog.
- The body is pinned only where the page has a classic scrollbar (Windows, Linux, styled scrollbars), so the root can keep an empty scrollbar track and nothing moves sideways (R-02). There the pinning works as before; desktop browsers did not show the jump.
- Without a classic scrollbar (phones, macOS overlay scrollbars) nothing is pinned. The page keeps its scroll position; a scroll made by script while locked is put back at once (from the `scroll` event, before the frame is drawn), and releasing goes back to the offset from before if anything moved it. A release that asks not to restore (a router changed the page, R-11) leaves the page at the top.

## Alternatives considered

- Keep pinning everywhere: keeps the jump and the toolbar change on iOS.
- Never pin: a classic scrollbar would disappear and the content would move sideways; `scrollbar-gutter: stable` keeps the gutter for the page but not for fixed elements, as 0002 found.
- Detect iOS and skip pinning only there: browser sniffing; the classic-scrollbar test already says where the track matters.

## Consequences

- Not tested in iOS Safari 17.4 to 26 (the support floor is 17.4): only the iOS 27.0 simulator was available. It is believed, not confirmed, that iOS honours `overflow: hidden` on the root for touch since iOS 16. A real iPhone check is part of SUB-49.
- `position: sticky` elements are no longer frozen behind a modal on phones; they stay where they were, as the page does not move.
- A page that scrolls itself while a modal is open sees that scroll undone, as with the pinned body before.
