---
'@subfloor/core': minor
---

A modal Dialog, sidepanel or sheet makes room for a phone's keyboard (SUB-130). iOS and Android lay it over the page, which covered fields low in the dialog and its buttons, with no way to scroll to them. Now the dialog keeps to the part of the page in view and scrolls the field being typed in into it. It moves together with the keyboard, without waiting for iOS to report it. While the keyboard is open the dialog has `data-keyboard="open"` (`"closing"` as it goes), with the heights out of view as `--sf-keyboard-top` and `--sf-keyboard-bottom`. It needs no change in a project; remove any handling of your own, or the dialog makes room twice.
