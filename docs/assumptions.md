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

## Open

| Id | Working assumption | Depends on it | How it gets confirmed |
| --- | --- | --- | --- |
| O-01 | iOS Safari ignores `overflow: hidden` on the root for touch scrolling, so body pinning is still needed. | R-01, decision 0002 | Manual phone check ([design](design/README.md#manual-check-on-a-phone)) with and without the script |
| O-02 | Body pinning stops touch scrolling in iOS Safari as it did in Kultomat. | R-01 | Same manual check on an iPhone |

## Disproved

| Id | Assumption | What showed it wrong, and when | What changed |
| --- | --- | --- | --- |
| X-01 | `scrollbar-gutter: stable` on the root prevents the shift while the body is pinned. | Fixed-position elements ignore the root's gutter (design of 0002, 2026-11-27) | Empty `overflow-y: scroll` track with the script |
