# Status

Rewritten, not appended, at every handoff and whenever the state changes materially. Under one page; history lives in Git.

Updated: 2026-12-02 by Claude (agent)

## Goal

SUB-38 (plan approved by the owner, 2026-12-02; branch `fix/dir-in-next`): `dir="rtl"` on a part of a page counts after Next.js's CSS build, for the Switch, the Segmented row's fade and the calendar's arrows. `0.5.0` is released.

## State

- `0.5.0` is on npm and `latest` for all three packages, from `8e56414` (#61), with provenance and tags. Every job of [its release run](https://github.com/Phunkhouse/subfloor/actions/runs/46889595735) passed. In it: SUB-40 (`sf:closed`, `returnFocus`), SUB-39 (a dialog reopened right after closing stays open) and SUB-37 (a menu no longer scrolls the page under a fixed bar); all three are Done. Installing it from npm in a consuming project has not been checked; Santana's SAN-38 is the first.
- SUB-38 on this branch, checked locally (below). The fixture's build output had no `:dir()` left in the switch, segmented and date CSS (each a `:lang(ae)`… list). `apps/next-fixture/e2e/rtl.spec.ts` on unfixed code: the right-to-left switch moved +18px (the wrong way) and the row's fade was `to right`. The first fix, the rules inside `@supports selector(:dir(rtl))`, did not help: the build kept the condition and still rewrote the selector inside (all three failed again). Fallback (owner: "Yes, the fallback"): the switch's knob by `margin-inline-start`; the calendar's arrows by the `dir` its script sets on `.sf-calendar`; the segmented fade by `data-dir`, set on the row by its script. A patch changeset.
- How popovers are placed and opened, with the measurements and limits: decision 0018.

## Next step

1. The owner reviews the SUB-38 PR, with CI green.
2. Runbook step 7: install `0.5.0` in one consuming project and run its checks (Santana's SAN-38).

## Blockers and open questions

- SUB-2: the scope and the support floor are confirmed. Its review of decisions 0001 to 0003 is still the owner's.
- Manual iPhone check of the scroll lock (steps 1 to 5) not done yet (O-01, O-02; SUB-3).
- O-07: `MobileNav` with `next/link` not yet tried in a Next.js app (SUB-5).
- Before Safari 26, popovers are a sheet along the bottom edge (decision 0004); no automated test covers that.
- The owner wants to be asked before any local test run, as another project may be testing on the same machine.
- GitHub also requires the five browser jobs and `next` for `main`, not only `check` and `playwright` as `AGENTS.md`, the runbook and `e2e.yml` say (seen on 2026-12-01). `playwright` covers those six. Removing them from the rule is proposed, not decided.
- Not known: whether npm allows a rejected version to be staged again.

## Last verified

On branch `fix/dir-in-next`, 2026-12-02, macOS: `pnpm test:next` at `a494169` (the test only): 80 passed, 3 failed in `rtl.spec.ts` (switch +18px, fade `to right`, the date test's own selector, since fixed). With the `@supports` fix (`5f4420b`): the same 3 failed (the date arrows now reached: not mirrored). With the fallback (`dba56ad`, then the Next.js choices test reading the knob's margin instead of its transform): `pnpm test:next` 83 passed; `pnpm verify` (92 unit tests); `choices.spec.ts`, `segmented.spec.ts` and `date-field.spec.ts` on five projects, port 4392: 631 passed, 29 skipped. The rest of the suite is left to CI.

Before that: `0.5.0` released from `8e56414`, every job of its release run passed; npm shows `0.5.0` as `latest`, and the tags point at `8e56414`.
