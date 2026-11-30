# 0013. Checkboxes, radio buttons and switches as native inputs drawn by the kit

Date: 2026-11-30  
Status: accepted (scope and the neutral selected colour approved by the owner, 2026-11-30; SUB-24)

## Context

The owner prefers custom-looking controls to the browser's. A read-only survey (2026-11-29 and 2026-11-30) found drawn native inputs in Systerna (one can be partly ticked in a row of its own), the browser's look in Santana, Kultomat and Job Assistant, and two kinds of switch in Kultomat: native checkboxes with `role="switch"`, and a button. Santana and Systerna put a checkbox's hint inside its label.

A prototype on all five Playwright projects (2026-11-30) showed that a hint inside the label becomes part of the name, and that React neither reports a change made before it hydrates nor keeps it: a controlled box unticks itself at the next render.

## Decision

- **Native inputs with `appearance: none`**, drawn with borders, backgrounds and `::before`. The keyboard, forms, reset, `required` and use without JavaScript are the browser's. A switch is a native checkbox with `role="switch"`, so a form sends it.
- **The label holds only the name; the hint and error come after it.** The label's `::before` covers the whole row, so all of it can be pressed. The input and any links are above that cover, and the row is isolated, so nothing in it is above other parts of the page.
- **The script fills only two gaps:** partly ticked, which HTML has no attribute for, and the focus ring that WebKit drops after arrow keys. Segmented had the second fix already, so both now share it (`arrow-focus.ts`). `initChoices()` sets partly ticked only once for each box: later, the state is the user's or the project's.
- **One React hook for early changes** (`useEarlyChange`), from Segmented. It reports to `onCheckedChange` or `onValueChange`. `onChange` is not called, because there is no event.
- **Errors:** a `radiogroup` can have `aria-invalid`, a plain group cannot. `data-invalid` gives both groups' controls the error look, and the error describes the group.
- **Selected uses the primary Button's colours**, through tokens of its own, so a project can change it with one or two tokens.
- **Printed with its background** (`print-color-adjust: exact`): browsers leave backgrounds out by default, and a ticked box would look empty.

## Alternatives considered

- The browser's look with `accent-color`: the owner prefers a custom look.
- A hidden input with a drawn element beside it, or a `<button>` with a role: more markup; a button is also not sent with a form.
- A `<label>` around the whole row, named with `aria-labelledby`: it would keep the hint out of the name, but links would be inside a label. Considered, not tried.
- The blue focus colour for selected: it stands out more, but does not match the primary Button.
- A separate core function that also handles "select all": which boxes belong together, and what is saved, is the project's.

## Consequences

- Text in a row cannot be selected with the mouse.
- Radio buttons' ids end in their position, not their value: `aria-describedby` is a list separated by spaces, so a value with a space would break the link to its hint.
- A checkbox on its own has a touch area larger than its box, so it needs room around it.
- `:indeterminate` also matches radio buttons while none of their group is chosen, so the CSS uses it only on checkboxes. `:where()` keeps that rule no stronger than the error and disabled rules.
- Forced colours would remove the drawn marks, so the controls set system colours themselves.
- A global `input { … }` or `label { … }` rule in a project restyles them, as it does the other fields.
- `subfloor eject segmented` copies two more files. The React file is `Toggle.tsx`, not `Choice.tsx`: ejected beside `choice.ts`, `./Choice` would mean `choice.ts` on a Mac or Windows. Since SUB-30, `eject` gives a core file with such a name another one, so this name is no longer needed for that.
