# Rules for projects that use Subfloor

These rules come with `@subfloor/core` and match the version installed beside them: `node_modules/@subfloor/core/consumer-rules.md`. Versions before 0.3.1 do not have this file.

Point to them from the project's `AGENTS.md` (or `CLAUDE.md`) instead of copying them, so they cannot fall behind the installed version:

```markdown
## UI foundation: Subfloor

- Before building or changing UI, read `node_modules/@subfloor/core/consumer-rules.md`, the rules for the installed Subfloor version, and follow them.
```

## Rules

- Overlays, menus, form fields, segmented controls and buttons come from Subfloor (`@subfloor/core` with `@subfloor/react` or `@subfloor/astro`): Modal, Sidepanel, Sheet, Mobile nav, Popover, Menu, ThemeMenu, Snackbar, Select, TextField, TextArea, DateField, TimeField, Checkbox, CheckboxGroup, RadioGroup, Switch, Segmented, SegmentedLinks, Button and ButtonLink today. Never hand-roll a modal, sidepanel, sheet, phone menu, dropdown, theme switch or its storage and early script (use ThemeMenu, or `setThemeChoice` and `themeScript` behind your own row), snackbar, or a label with its hint and error, never hand-roll a segmented control or a row of link tabs (a choice in place is Segmented; a choice with its own address is SegmentedLinks, without tab roles), never style a bare `<select>` or draw your own caret (use Select, or `caret` on Popover and Menu), never draw your own checkbox, radio button or switch or leave the browser's look on one, and never add a scroll lock, focus trap or `inert` handling of your own.
- Snackbars: an undo that says what it did keeps the same snackbar with `action.then: 'stay'` and changes its words in place, rather than showing a new one (focus would go back to a button the undo may have removed). One that must not go away by itself (users who need time, WCAG 2.2.1) uses `timeout={Infinity}`, not a very large number and not `tone="problem"`, which is an alert. An action whose work is still running is `action.disabled` (or `setActionDisabled()`), never removed and put back or given `disabled` yourself: it keeps focus, and presses do nothing meanwhile.
- Menus: a second, quieter line under an item's words is `description` on the item, not words of your own after the label: the item's name and typeahead stay its words.
- Dialogs: a confirm step that must not close while its action runs uses `dismissible={false}` (`data-dismiss="off"`), not its own Escape handling, and closes itself when the work is done. A full-screen modal that should only fade sets `--sf-dialog-enter-from: none` on its class, not `transform`. Focus starts on `data-autofocus`; React's `autoFocus` fails on content React adds when the dialog opens. To put focus elsewhere than the opener after closing (its card is gone), use `returnFocus` in React or cancel `sf:closed` on the dialog (it does not bubble), and give it something that takes focus (`tabindex="-1"` on a heading); do not focus from the page while the dialog is still closing, as the page is inert then. A dialog removed while open (a route closed it) gives focus back only if focus was lost, to `returnFocus` or the opener: if the page moves focus on, do it in a layout effect or with `autoFocus`, as a `useEffect` runs after the removal.
- Import `@subfloor/core/base.css` once (root layout or global stylesheet). The React and Astro components bring their own styles; do not also import `components.css` unless you use the plain-script API (`showSnackbar`, `createDialog`) without them.
- The React components import their own CSS, which Node cannot load, so a bundler must take Subfloor in rather than leave it to Node. Next.js does by itself. Astro with React islands needs `vite: { resolve: { noExternal: ['@subfloor/core', '@subfloor/react'] } }` in `astro.config.mjs` (else `astro build` fails with `Unknown file extension ".css"`); Vitest needs `test: { server: { deps: { inline: [/@subfloor\//] } } }` in its config (the same error).
- Customise with `--sf-*` tokens, the `sf-*__*` part classes and `data-*` attributes, in your own CSS. Subfloor's CSS is in `@layer subfloor`, so your CSS wins without `!important`. Keep global element rules (`a { … }`, `button { … }`, `input { … }`, `label { … }`) scoped, or they restyle the kit's parts too.
- A global reset outside a layer beats the kit as well. The `globals.css` that `create-next-app` writes has `* { padding: 0; margin: 0 }` and `a { color: inherit; text-decoration: none }`: they take the padding off buttons, move an open dialog to the top-left corner and change a `ButtonLink`'s colour. Keep only `box-sizing` from such a reset, or put it in a layer that is named before Subfloor's in the first CSS the page loads (`@layer reset, subfloor;`). A layer first named after `base.css` beats the kit too. Tailwind's preflight is fine when `tailwind.css` is imported before Tailwind.
- Buttons: an action is `Button`, a link that looks like one is `ButtonLink`. Where a whole row or bar is the link or button and a button is only drawn inside it, use `ButtonLook` (plain HTML: `<span class="sf-button" data-look data-variant="…"><span class="sf-button__label">…</span></span>`), never `sf-button` on an element of your own; add `aria-hidden="true"` when the row's own words already name it. While an action runs, set `busy` (React) or call `setButtonBusy()`, never `disabled`, which drops focus; say what is happening with `busyLabel`. Use `busyOnSubmit` (Astro, plain HTML) only for a form the browser sends, not one your script handles. Nothing is blocked without JavaScript, so the server must still handle duplicates safely.
- Buttons in a dialog's header (previous and next, "2 of 5") go in its actions: `headerActions` in React, the `header-actions` slot in Astro, `.sf-dialog__actions` in plain HTML, with `className="sf-dialog__action"` and an `aria-label` on icon buttons. Never put buttons inside the title or build a header of your own; the actions never start a sheet's swipe.
- An item opened beside its list (a detail panel that leaves the list usable) is a `Sidepanel` with `inlineAt` (a media query, such as `(min-width: 768px)`), placed in your layout where it should show, with the modal form for smaller screens in `placement` (often `bottom`). Do not build a non-modal region of your own with its own Escape and focus handling. Keep it mounted, drive `open` from the chosen item, and give its column a height; its body scrolls.
- A Sheet (`placement="bottom"`) closes when swiped down by its header on touch devices. Do not add a drag handle or swipe code of your own. Turn it off for one sheet with `swipeToClose={false}` (plain HTML: `data-swipe="off"`), for example where closing by accident would lose work; × and Escape still close it.
- Fields: in React, use `onValueChange` for a controlled `TextField`, `TextArea` or `Select`: `onChange` misses what was entered before React hydrates, and it is then lost. Search is `type="search"`: it has a clear button, so do not add one or hide the browser's yourself. A date is `DateField` and a time is `TimeField` (from `0.2.0`, which removes `type="time"`), never a bare date or time field or a picker of your own. Keep their values as text (`2026-11-30`, `14:30`), never a `Date`. `minuteStep` is the step of the time list; any minute can be typed. Choosing an hour and a minute are two changes, so do not save or close anything on the first. Set `lang` on the page, and translate their words with `labels`. A script that sets a value in plain HTML or Astro calls `sync()`. Check the day or time on the server too. A unit is `suffix`, a field for a few characters is `short`. Use `hideLabel` only where the purpose is clear without the label; a placeholder does not replace one.
- Choices: `Checkbox` to agree to or include something, `CheckboxGroup` for any number of a few, `RadioGroup` for one of a few with room to explain, `Switch` for a setting that is on or off. Put links and explanations in `hint`, not in the label. Use `onCheckedChange` / `onValueChange` in React: `onChange` misses a change made before React hydrates. Saving, "select all" and "choose at least one" are yours; show a problem with `error`.
- If Subfloor lacks something or has a bug, fix it in Subfloor (or ask for it there), not in this project. `subfloor eject` is the last resort and the copy stops getting fixes; record why in a decision.
- Light and dark: the default colours follow the page's `color-scheme`. Set it to match what the page shows (`light`, `dark`, or `light dark` to follow the device). Where the user chooses a theme, ThemeMenu (or `setThemeChoice`) sets it, with `themeScript()` first in `<head>`. It sets `color-scheme` on `<html>` itself, so it wins over the one in your stylesheet: add the script and the menu only where the user may choose. Without it, Subfloor stays light.
- Focus rings: Subfloor keeps the last input on `<html>` as `data-sf-input` (`pointer` or `keyboard`), and its own parts show a ring only after a key, as iOS Safari would otherwise show one wherever a script moves focus after a tap. Make your own rings follow it instead of plain `:focus-visible`, for example `:focus-visible { outline: … }` plus `:root[data-sf-input='pointer'] :focus-visible:not(input, textarea) { outline: none }`. On a page with none of Subfloor's dialogs, popovers, menus or snackbars, call `trackInput()` from `@subfloor/core` once. Do not track input yourself.
- Fixed header or bottom bar: set `--sf-fixed-top` / `--sf-fixed-bottom` to their heights instead of your own `scroll-padding`.
- Phone menu: `MobileNav`, from the side (`start`, `end`) or, for a menu that drops from under the bar, `placement="top"` with its toggle inside the bar's `<header>` (it starts where the nearest `<header>` around the toggle ends, so do not put the toggle in another `<header>` inside the bar, such as a card's; elsewhere it starts at `--sf-mobile-nav-top`). Do not build a sheet under the bar of your own, or make the bar reachable while it is open: a press on the bar closes it, and its close button is in the menu. Submenus are groups in `links` (`{ label, links }`, one level), not nested menus or panels of your own. A toggle that turns into a cross is your CSS, by the menu's `data-state`.
- Keep a dialog component mounted and drive it with `open`; unmounting skips its closing transition. Set `open` in `onOpenChange`.

### Checklist for any new UI piece

Before it is done, check each of these (Subfloor's own tests cover them for its components; re-check if you compose something new):

1. It works with the keyboard alone, with the right roles and names.
2. Keyboard focus is always visible and never lost: when something closes, it goes back to what opened it, or stays where the user pressed.
3. Touch targets are at least `--sf-touch-target` (44px), and nothing is wider than a 320px screen.
4. Light and dark follow the page's `color-scheme`, and no state (error, selected, disabled) relies on colour alone.
5. Reduced motion: no animation.
6. With JavaScript off it works as far as the platform allows.
7. It works in Chromium, WebKit and Firefox, on a computer and a phone.

### And for a new modal overlay

A modal, sheet, side panel or phone menu takes over the page while open, so check these as well:

1. The page behind does not scroll: wheel, keyboard, and a finger on a real iPhone.
2. Nothing moves sideways when it opens (desktop with a classic scrollbar).
3. Focus moves in, cannot reach the page behind, and returns to what opened it, also in Safari.
4. Escape and a click on the backdrop close it; a drag that ends on the backdrop does not.
5. The page behind is inert: no focus, no clicks.
6. Long content scrolls inside it and never pushes it past the screen (`dvh`, safe areas).
7. Closing waits for its transition, not a timeout.
8. With JavaScript off it opens and closes where the platform allows, and is hidden until opened.
9. It renders closed on the server (no flash of open overlays).

### Upgrading Subfloor

- `@subfloor/core`, `@subfloor/react` and `@subfloor/astro` share one version; bump them together (`pnpm up @subfloor/core @subfloor/react`) and run this project's checks. A version less than a day old can make pnpm add it to `minimumReleaseAgeExclude` in `pnpm-workspace.yaml`: wait a day, or ask the owner before keeping that.
- Patch: fixes only. Minor: new components, options, tokens or events; existing ones keep working. Major: something public removed or renamed; follow the migration notes in the package's `CHANGELOG.md`. **Before 1.0, such a change comes in a new minor version** (0.1 to 0.2), and a `^0.1.0` range does not take it by itself. Read the changelog before every new minor version.
- Read the changelog for behaviour changes your own tests may notice (timing, focus), new peer dependencies, and CSS notes.
- Ejected components do not update, and they use their own copy of the CSS; re-eject or port the fix by hand.
- This file is updated with the package, so an upgrade brings its rules too. Read it again after every new minor version. A project that pasted an older copy into its `AGENTS.md` replaces it with the pointer at the top of this file.
