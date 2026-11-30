# 0012. Swipe a sheet down by its header, on touch devices

Date: 2026-11-30  
Status: accepted (asked for and scope approved by the owner, 2026-11-30; SUB-13)

## Context

The owner wants a sheet on a phone to close when swiped down, as in Kultomat, by default. Kultomat's `SheetGrab` is a strip that each sheet adds, and after a swipe past 100px it resets the sheet's position as it closes. No platform feature closes a `<dialog>` by swiping.

## Decision

- **Only the header is swiped**, with a bar that CSS draws at its top (`::before`). Existing sheets get it without new markup. The header has `touch-action: none`, so the browser never takes that touch for scrolling. The content keeps its own scrolling, so the two never compete.
- **On where `(pointer: coarse)` matches**, not below a width: a tablet counts, a narrow desktop window does not. Only `pointerType: 'touch'` moves the sheet. CSS and script use the same conditions (`data-placement="bottom"`, no `data-swipe="off"`), and CSS also needs `data-state`, which only the script sets, so there is no bar without the script. On a device mainly used with a mouse that also has a touchscreen, the script does not start a swipe either.
- **The sheet stays 8px behind the finger for the whole swipe.** A touch becomes a swipe after 8px, so a tap that moves a little still works. Catching up would need a jump or an uneven movement.
- **The script only moves the sheet and decides.** Closing is the dialog's own `close('swipe')`. Every close first lets go of the sheet: it reads the style, so the browser records where the sheet is, then removes its inline styles in the same task as `data-state` becomes `closing`. The kit's own closing transition then starts from there. No second animation is needed, and Escape during a swipe works the same way.
- **The finger's listeners are on the window**, for that touch only, so the swipe also ends if the finger leaves the sheet or its first target leaves the page. So the script does not need to capture the pointer.

## Alternatives considered

- A separate handle element, as in Kultomat: every sheet, also in plain HTML, would need new markup, and the header would not be swipeable.
- Swiping from the content when it is scrolled to the top: the browser and the script compete for the same touch. Not in the approved scope.
- A width such as Kultomat's 900px: wrong for a narrow desktop window and a large tablet.
- Moving it with a custom property: it would be inherited by everything in the sheet, so each move could restyle all of it. Not measured.

## Consequences

- `DialogCloseReason` gets `swipe`. Code that handles every reason needs it too.
- A bottom sheet's header is a little taller on touch devices. Its text cannot be selected, and a pinch cannot start there.
- A sheet without `.sf-dialog__header` cannot be swiped.
- Where a swipe by accident would lose work, the project turns it off for that sheet. × and Escape still close it, so this alone does not protect unsaved work.
- Real touches are tested only in Chromium, so this needed a check on a real iPhone. The owner did it on 2026-11-30, and all of it worked (C-08).
