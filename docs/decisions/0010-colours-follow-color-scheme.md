# 0010. The colours follow the page's color-scheme

Date: 2026-11-29  
Status: accepted (proposed to the owner, who answered "yes SUB-22 first", 2026-11-29; SUB-22; the owner confirmed on 2026-11-30 that pages without `color-scheme` stay light)

## Context

The dark colours followed only the device (`prefers-color-scheme`). A read-only survey of the owner's projects on 2026-11-29 showed where that is wrong for a project that uses the default colours:

- Kultomat, Santana and Moneyverse let the user choose light or dark. A choice that differed from the device was ignored.
- Systerna is always dark, so it got light colours on a light device.
- The portfolio is light only, so it got dark colours on a dark device.

Kultomat, Santana, Moneyverse, Systerna and Job Assistant set the CSS property `color-scheme` to match what they show. The portfolio does not set it. Only Kultomat, Santana and Moneyverse use `data-theme`: Santana always sets it; the other two leave it out when the user follows the device.

## Decision

- All 13 colours that are different in dark use `light-dark()`, so they follow `color-scheme`: the project's choice, the device with `color-scheme: light dark`, and a dark section of a light page.
- The old lists stay first, and the `light-dark()` list is inside `@supports`:
  - A browser without `light-dark()` (Safari and iOS before 17.5, Chrome before 123, Firefox before 120; [C-07](../assumptions.md)) keeps following the device.
  - Next.js 16.4.6's CSS build replaced a bare `light-dark()` with variables that are missing on a page whose CSS sets no `color-scheme`, so the colours were transparent. It left the list inside `@supports` alone.
- Subfloor does not set `color-scheme`. Where `light-dark()` is supported, a page without it gets light colours, also on a dark device. The browser draws that page light too.

## Alternatives considered

- `data-theme` rules: each project has its own, some have none, and it would make Subfloor depend on one project's convention.
- A bare `light-dark()`: shorter, but transparent in the Next.js build above, and broken in browsers without it.
- `color-scheme: light dark` in `base.css`: would keep today's behaviour for a page that does not set it, but could turn a light-only page's background and form controls dark.

## Consequences

- The release is minor, not major: nothing has been published yet, so there is no release to break. The changeset starts with the upgrade note.
- **A project with a dark theme must set `color-scheme`.** Without it, the default colours stay light (upgrade note in the changeset).
- The dark colours are written twice. A unit test (`packages/core/test/tokens.test.ts`) compares both lists, as every Playwright browser uses the second one.
- A change in Next.js's CSS build could break it again. `apps/next-fixture/e2e/theme.spec.ts` tests a production build in Chromium.
