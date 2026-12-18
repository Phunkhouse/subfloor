# Assumptions register

Approving a plan does not confirm an assumption: it stays open until the owner confirms the fact or a reliable source verifies it. When an entry changes, update the rules and tests that depend on it in the same change.

## Confirmed

| Id | Fact or decision | Source and date | Depends on it |
| --- | --- | --- | --- |
| C-01 | Overlays in the owner's projects let the page scroll behind them; Kultomat fixed it, Systerna has it. | Owner's brief; code read 2026-11-27 (Kultomat #163, Systerna #235) | R-01 |
| C-02 | `showModal()` does not lock page scrolling. | Kultomat `use-scroll-lock.ts` and its comment; the HTML dialog spec has no scroll lock (read 2026-11-27) | R-01 |
| C-03 | Chromium, WebKit and Firefox (Playwright 1.65) support Invoker Commands and `closedby`. | `no-js.spec.ts` ran unskipped on all four projects, 2026-11-27, and on Firefox 159 (SUB-14), 2026-11-27 | R-10 |
| C-05 | The repository is `Phunkhouse/subfloor`, public, over the `github-personal` SSH alias. | Owner, 2026-11-27 | `AGENTS.md` Git remote, CI, Pages |
| C-04 | WebKit on macOS keeps overlay scrollbars even when `::-webkit-scrollbar` is styled. | R-02 test, 2026-11-27 | R-02 test skip |
| C-06 | Firefox behaves like Chromium for everything tested, except where focus waits after a modal's last control (the body, not the browser UI) and overlay scrollbars on macOS. | `firefox` Playwright project (Firefox 159): the whole suite passes, R-02 skipped for overlay scrollbars, 2026-11-27 (SUB-14); CI on the SUB-14 PR | R-01 to R-15 |
| C-07 | CSS `light-dark()` works from Safari and iOS 17.5, Chrome 123 and Firefox 120. | [caniuse](https://caniuse.com/mdn-css_types_color_light-dark) and [MDN's browser-compat-data](https://raw.githubusercontent.com/mdn/browser-compat-data/main/css/types/color.json), read 2026-11-30 | R-41, decision 0010. Of the supported versions (C-12), only Safari 17.4 uses the fallback |
| C-08 | In iOS Safari, `touch-action: none` on a sheet's header keeps the browser from scrolling or refreshing the page with that touch, and a drag that starts on × is not a press (was O-08). | Owner, on a real iPhone, 2026-11-30: "All of step 6 works" ([design](design/README.md#manual-check-on-a-phone)); model and iOS version not recorded | R-49, R-52, decision 0012 |
| C-09 | In iOS Safari, the native date and time fields and the search field's clear button are all right as built (was O-09). Dates and times have since become `DateField` and `TimeField`. | Owner, on a real iPhone, 2026-11-30, about step 7 as a whole, not each point: "It's allright, but still I want custom datepickers and timepickers" ([design](design/README.md#manual-check-on-a-phone)); model and iOS version not recorded | R-60, R-61, decision 0014 |
| C-10 | The `@subfloor` npm scope is the owner's (was O-04). | Owner created the `subfloor` organisation on npmjs.com, 2026-12-01 (screenshot: "subfloor was created with a default team called Developers!") | Package names |
| C-11 | The date field works in iOS Safari (was O-10). | Owner, 2026-12-01, after being asked to do step 8 on an iPhone, about the step as a whole, not each point: "Landed, verified in iOS" ([design](design/README.md#manual-check-on-a-phone)); model and iOS version not recorded | R-64, R-66, R-69, decision 0015 |
| C-12 | Browser support floor: Safari and iOS 17.4+, and the last two versions of Chromium and Firefox (was O-03). | Owner, 2026-12-01: "support safari and ios 17.4+", after being asked about the whole floor and told that popovers are a sheet along the bottom edge before Safari 26. Not checked against the consuming projects' audiences | `@starting-style`, `:has()`, `dvh`, `:modal` usage; decision 0004 |
| C-13 | The time field works in iOS Safari (was O-11). | Owner, 2026-12-01, asked whether they did step 9 on an iPhone and it passed: "Yes, it passed", about the step as a whole, not each point ([design](design/README.md#manual-check-on-a-phone)); model and iOS version not recorded; nothing said about VoiceOver | R-70 to R-75, decision 0017 |
| C-14 | `MobileNav` with `renderLink={(p) => <Link {...p} />}` behaves in the Next.js App Router as with the `pushState` stand-in: one `navigate` close, the new page at the top, focus on the toggle (was O-07). | `apps/next-fixture/e2e/mobile-nav.spec.ts`, Next.js 16.5.1, Chromium, in production and in Strict Mode (`next dev`): a menu in a layout kept across two pages, opened 1,500px down the first, its `next/link` to the second followed; 2026-12-16 (SUB-5). Not tried in WebKit or Firefox, nor with links passed as children, as Kultomat's menu does | R-11, R-14 |
| C-15 | iOS Safari honours `overflow: hidden` on the root for touch: with the long modal, the sidepanel, the sheet or the mobile nav open, dragging the backdrop or past the end of its content does not scroll the page behind, the sheet stays within the screen when the phone turns, and closing leaves the page where it was. No body pinning is needed on phones (decision 0021). | Owner, on a real iPhone 14 Pro with iOS 27.3, 2026-12-16, steps 1 to 5 of the [manual phone check](design/README.md#manual-check-on-a-phone) on the published playground (built from `da565a2`): "everything passed". Also passed in the iOS 27.0 simulator the same day. Not checked on iOS 17.4 to 26; the owner judged the check enough without them (2026-12-18: "I think we have checked enough") | R-01, decision 0021 |
| C-16 | Android Chrome honours `overflow: hidden` on the root for touch, as iOS Safari does (C-15): with the long modal, the sidepanel, the sheet or the mobile nav open, dragging the backdrop or past the end of its content does not scroll the page behind or pull to refresh, the sheet stays within the screen when the phone turns, and closing leaves the page where it was (was O-12). | Owner, on a Motorola moto g54 5G with Android 15 and Chrome 159.0.8154.58, 2026-12-18, steps 1 to 5 of the [manual phone check](design/README.md#manual-check-on-a-phone) on the published playground (built from `da565a2`): "everything passed". One phone and one Chrome version; other Android browsers not checked | R-01, decision 0021 |

## Open

None.

## Disproved

| Id | Assumption | What showed it wrong, and when | What changed |
| --- | --- | --- | --- |
| X-01 | `scrollbar-gutter: stable` on the root prevents the shift while the body is pinned. | Fixed-position elements ignore the root's gutter (design of 0002, 2026-11-27) | Empty `overflow-y: scroll` track with the script |
| X-02 | iOS Safari ignores `overflow: hidden` on the root for touch scrolling, so body pinning is still needed (was O-01; O-02, that pinning stops it, went with it). | In the iOS 27.0 simulator, `overflow: hidden` alone held the page against swipes on the backdrop and on the dialog, and pinning made the page jump to the top and back (decision 0021, 2026-12-02, SUB-49). Confirmed on a real iPhone (iOS 27.3) since: C-15 | Phones are no longer pinned; only a classic scrollbar is (decision 0021) |
