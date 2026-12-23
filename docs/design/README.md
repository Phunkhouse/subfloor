# Design source of truth

Subfloor is the layer under each project's design: it fixes behaviour and gives neutral defaults, and every visual value is a token the project overrides. The live reference is the playground (`pnpm dev`).

## Interaction principles

- Overlays: the page behind does not scroll, does not move sideways and cannot be focused or clicked. Escape, the close button and the backdrop close them. Focus returns to the opener. See R-01 to R-08 in [SPEC.md](../SPEC.md).
- Motion: open from `@starting-style` (popovers with a `@keyframes` animation, decision 0018), close with a shorter, accelerating transition; none under reduced motion.
- Touch targets: at least `--sf-touch-target` (44 px).
- Phone heights use `dvh`; edges respect `env(safe-area-inset-*)`.

## Visual system

Tokens and their defaults: `packages/core/src/styles/tokens.css`, shown on the playground's Overview page. Neutral greys with a blue focus colour, light and dark by the page's `color-scheme` (R-41). Proposal: projects set their own colours, radius and fonts; the defaults only need to look acceptable.

## The playground's own look

Mockups: [Subfloor mockups](https://claude.ai/artifact/GsKhMp6jTMyRjYkkXRyrgm) (private to the owner; overview, modal and phone sheet). The owner asked on 2026-11-30 to build them and to use the logo as the favicon. The logo (`apps/playground/public/favicon.svg`, also in the header) is the app icon the mockups use, a variant of 06c in [Subfloor logo variants](https://claude.ai/artifact/5GfsrrwmW7Az7NU3WDXZec).

- The look is in `apps/playground/src/styles/site.css`: its own `--site-*` colours, light and dark, and overrides of `--sf-*` tokens, as in any other project. The kit's defaults do not change; the token tables show those.
- The mockups are light only. Dark uses the colours of the logo page, and the agent chose the rest. **Proposal.**
- Geist and Geist Mono come with the site (Fontsource), so nothing is loaded from Google.
- Header: the mockups list every page in a row, which no longer fits. **Decided** (owner, 2026-11-30): one row with a Components button that opens the kit's Popover, with page links grouped by "top layer" and "in flow" (from `src/lib/pages.ts`). With large text on a narrower screen it takes two rows. Phones keep the mobile menu. Without JavaScript, phones get every page as a plain link, and wider screens keep the button. A browser without popovers gets plain links too.
- When a web font arrives late and moves a link's target, the page follows the target if it was still exactly there (a script in `Docs.astro`; WebKit does not do this itself, SUB-29). A visitor who has scrolled stays where they are. Without JavaScript, the gap remains in WebKit.
- The mockups have no Checkbox, Radio or Switch either (SUB-24). Their cards are the real ones, after the form fields, and share one page.
- The mockups have no Button (SUB-23 came later). Its card follows the other components in the page's flow: the real button, with "See the docs" below it.
- Where the mockups differ from the kit or a decision, the site follows the kit or the decision: "Try it" opens the real component; Mobile nav is drawn at the end edge, its default; Segmented keeps its edge and 44 px (R-37); the sheet has its drag bar only on touch devices, where it can be swiped down (R-49); its "selected" line is at the top of its body, with 30 options; real tabs are not "next on the list" but wait until a project needs them; check 8 says "where the browser allows" (R-10).

## Manual check on a phone

Playwright WebKit is not iOS Safari. Before a release that changes the scroll lock, the swipe, the keyboard room or the text fields, on a real iPhone (and an Android phone):

1. Open the playground (`pnpm --filter playground exec astro dev --host`), scroll the Modal page half way.
2. Open the modal, the sidepanel and the sheet in turn. Drag the backdrop up and down with a finger: the page must not move.
3. In the sheet, scroll the list to its end and keep dragging: the page must not move.
4. Close each one: the page is where it was, and nothing jumped.
5. Rotate the phone with the sheet open: it stays within the screen.
6. Swipe the sheet down (R-49 to R-52), by its bar and by its title:
   - Let go far down: it closes from there, without a jump. A quick flick closes it too. After a short, slow drag it goes back.
   - The page behind never moves, and the browser does not refresh the page. Hold the title for a moment, then drag: no text is selected.
   - Tap ×: it closes. Drag down from × and back up again, then let go: it stays open.
   - Scroll the list, also at its top: the sheet does not move.
   - Open "Open sheet (no swipe)": no bar, and it cannot be swiped.
   - With Reduce Motion on, it follows the finger and does not animate after it.
   - Keyboard (R-215), on `/test/keyboard-room/`, in the sheet, the centred dialog and the sidepanel: tap a low field. The dialog moves together with the keyboard, and the page behind stays put. The field shows above the keyboard with its label, and so does Save. Scroll to the first and last field; go on with the keyboard's arrows. Close the keyboard: the dialog has its size again. Then close it with the keyboard open: the page is where it was.
7. On the Form fields page, under "Search and suffix" (R-60; dates are now in step 8, times in step 9):
   - Type in the first search field: one × appears, and it is easy to tap. Tap it: the text goes, the × too, and the keyboard stays or comes back, so that you can type again.
   - Type a long text: it never runs under the ×. The page does not zoom in.
8. On the Date field page (R-64 to R-69):
   - Tap "Start", on the text and then on its icon: each time, a calendar opens in a sheet. The keyboard and the phone's own picker do not appear, and the page does not zoom in.
   - Tap a day: the sheet closes, and the field shows it. Open it again: that day is filled. Tap Clear: the field is empty. Today works too.
   - Tap the label "Start": nothing opens.
   - Swipe the sheet down by its title, and close it with ×. The page behind does not move.
   - "Valid until": days before 10 November 2026 and after 20 January 2027 cannot be chosen, and there is no Clear.
   - "Open a sheet with a date": the calendar opens above that sheet. Choose a day: only the calendar closes.
   - Languages: the Czech and Arabic calendars are in their language, and the Arabic one runs from right to left.
   - Change months: the days are easy to tap, and the buttons do not move. Do it once more with the phone on its side.
9. On the Time field page (R-70 to R-75):
   - Tap "Start", on the text and then on its icon: each time, two lists open in a sheet. The keyboard and the phone's own picker do not appear, and the page does not zoom in.
   - Scroll each list with a finger, also past its ends: neither the page nor the sheet moves. Drag the sheet's header down: it closes.
   - Choose an hour: the field shows it at once, and the sheet stays open. Choose a minute: the sheet closes. Open it again, choose only another hour and close with ×: the hour is kept.
   - "Until": hours before 9 and after 17 cannot be chosen. "Another minute": 37 is in the list.
   - Languages: Czech has 24 hours, American AM and PM, and the Arabic lists run from right to left.
   - "Open a sheet with a time": the lists open above that sheet. Choose an hour and a minute: only the lists close.
   - Turn the phone on its side: both lists can still be reached and scrolled.

Last done by the owner on a real iPhone, 2026-11-30 (model and iOS version not recorded): step 6 (all of it worked), and step 7, still with the native date fields ("It's allright", C-09). Step 8: 2026-12-01 ("verified in iOS", C-11; model and iOS version not recorded). Step 9: 2026-12-01 ("Yes, it passed", C-13; model and iOS version not recorded). Steps 1 to 5: in the iOS 27.0 simulator (iPhone 17) only, 2026-12-16 (SUB-3), by Claude with simulated touches: the long modal, the end sidepanel, the sheet and the playground's mobile nav, each opened a little way down the page; drags on the backdrop and past the end of each one's scrolling content did not move the page; the sheet stayed within the screen turned to landscape and back; each closed with the page where it was. On a real iPhone: by the owner, iPhone 14 Pro with iOS 27.3, 2026-12-16, on the published playground: "everything passed" (C-15). On Android: by the owner, Motorola moto g54 5G with Android 15 and Chrome 159.0.8154.58, 2026-12-18, the same steps on the published playground, also watching for Chrome's pull to refresh: "everything passed" (C-16). Not on iOS 17.4 to 26: the owner judged the check enough without them, 2026-12-18.

## Open design questions

None.
