# Status

Rewritten, not appended, at every handoff and whenever the state changes materially. Under one page; history lives in Git.

Updated: 2026-11-30 by Claude (agent)

## Goal

SUB-27: search (with the kit's own clear button), date and time, suffix, short fields, hidden labels, and values entered before React hydrates (scope approved by the owner, 2026-11-30). R-59 to R-63, [0014](decisions/0014-clear-button-and-early-field-values.md).

## State

- Built on branch `feat/sub-27-text-field` from `main` at `d25a211`; its PR is for the owner's review. Core (`clear-button.ts`, `field.css`, tokens), React (`useFieldValue.ts`, the three fields) and Astro, demos on the Form fields page, Next.js fixture pages, eject, docs and a minor changeset.
- CI's image found a bug in the first version: a change made while React hydrates was reported twice, or followed by the value that the parent kept. Fixed in `useEarlyChange.ts` and `useFieldValue.ts`, and tested on purpose, without luck in timing. Checkbox, Switch, RadioGroup and Segmented did not have it in the same temporary test.
- On `main`: everything up to the eject file names and the smaller title (SUB-30, [#36](https://github.com/Phunkhouse/subfloor/pull/36)). Live at https://phunkhouse.github.io/subfloor/. Not on npm. Done policy `verified`. SUB-13, SUB-23, SUB-24, SUB-29 and SUB-30 are Done.

## Next step

Owner reviews and merges the PR, and checks the date, time and search fields on a real iPhone ([manual check](design/README.md#manual-check-on-a-phone), step 7). SUB-27 is Done only after both. The live Form fields page can be used once the PR is merged.

## Blockers and open questions

- Owner: the iPhone check of the fields (O-09, SUB-27).
- Owner: is the `@subfloor` npm scope free (O-04)? Confirm the browser support floor (O-03): anchor positioning needs Safari 26. (SUB-2)
- Manual iPhone check of the scroll lock (steps 1 to 5) not done yet (O-01, O-02; SUB-3).
- O-07: `MobileNav` with `next/link` not yet tried in a Next.js app (SUB-5).

## Last verified

- **Claude's review followed up** in the commit after `27e5bfb`: only the SPEC, the changeset, this file and text on the Form fields page changed, no component, script, style or test. On that tree, before this file was updated, on macOS: `pnpm verify` passed (34 unit tests), and `text-field`, `form-fields`, `inline-spaces`, `no-js` and `site` specs passed on all five projects (491 passed, 64 skipped). Not run again: everything below, which is for `27e5bfb`.
- Commands: `pnpm verify` (macOS), `pnpm test:e2e` and `pnpm test:next` (macOS and CI's image).
- Revision: `27e5bfb`, the first commit after `d25a211`. They ran on its working tree just before the commit; only this file changed after they started.
- Working tree: clean after the commit.
- Result: verify passed (exit 0, 34 unit tests). E2E: 1618 passed, 102 skipped, none flaky, in both. `pnpm test:next`: 60 passed in both.
- The new tests (`text-field.spec.ts`) in CI's image, on the same code: 10 times with 4 workers, 1470 passed, 30 skipped; 5 times with 12 workers, 735 passed, 15 skipped. An earlier run with 12 workers, on a busy machine, had 26 failures: timeouts, or the page or React not ready in 5 s, and no wrong value.
- Before that, the tests did not wait until React was ready (48 failures in 10 runs). The demo now marks itself when its effects have run.
- 40 mistakes made on purpose, on desktop Chromium and WebKit, all caught. Of the first 37, 36 were caught at first and the other after a stronger test; 3 are for the fix above. After the fix, the 5 for early values and the 3 new ones were run; two of these again after the tests waited for React. The others ran before the fix.
- Without the fix, 7 of the 8 tests of a change made while React hydrates fail in each browser tried (the other was never affected).
- With temporary files on macOS, all 11 ejected React components compile, alone and imported.
- Seen in screenshots: the fields in light in Chromium, WebKit and Firefox, and without JavaScript in WebKit; the clear button and its focus ring in light, dark and forced colours in Chromium, and in light in WebKit.
- Not run: a real phone, released Safari, a real screen reader, Windows, `pnpm verify` in CI's image.
