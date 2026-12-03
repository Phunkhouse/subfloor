# Status

Rewritten, not appended, at every handoff and whenever the state changes materially. Under one page; history lives in Git.

Updated: 2026-12-03 by Claude (agent)

## Goal

`0.9.0` is released. Nothing is in progress here; the owner picks the next task from the Vikunja queue.

## State

- `0.9.0` is on npm and `latest` for all three packages, from `221be81` (#82), with provenance and tags. In it:
  - minor: focus rings after keys only, also where a script moves focus after a tap, with `data-sf-input` on `<html>` and `trackInput()` (SUB-50, #80);
  - minor: `ButtonLook`, a button's look inside a bigger link or row (SUB-51, #81).
- SUB-50 and SUB-51 are Done, with the evidence in their status comments.
- Santana can now move its own ring rules onto `data-sf-input` and its cart bar and price rows onto `ButtonLook`. That work is Santana's.
- How popovers are placed and opened, with the measurements and limits: decision 0018.

## Next step

1. Runbook step 7: install `0.9.0` in Santana and run its checks (Santana's work).
2. The owner picks the next Subfloor task.

## Blockers and open questions

- SUB-2: the scope and the support floor are confirmed. Its review of decisions 0001 to 0003 is still the owner's.
- Manual iPhone check of the scroll lock (steps 1 to 5) not done yet (O-01, O-02; SUB-3). The owner checked SUB-49's fix on an iPhone (no jump, no scrolling behind a dialog); iOS 17.4 to 26 are untested (decision 0021).
- O-07: `MobileNav` with `next/link` not yet tried in a Next.js app (SUB-5).
- Before Safari 26, popovers are a sheet along the bottom edge (decision 0004); no automated test covers that.
- The owner wants to be asked before any local test run, as another project may be testing on the same machine.
- GitHub also requires the five browser jobs and `next` for `main`, not only `check` and `playwright` as `AGENTS.md`, the runbook and `e2e.yml` say (seen on 2026-12-01). `playwright` covers those six. Removing them from the rule is proposed, not decided.
- Not known: whether npm allows a rejected version to be staged again.

## Last verified

`0.9.0` on `221be81`, 2026-12-03: release run 47171774184 passed, `latest` on npm for core, react and astro with provenance, tags on `221be81`. Before it, `main` at `3d3355c` passed CI in every job, and #80 (SUB-50) was checked on the owner's iPhone.

`0.8.1` on `18862f4`: its release run passed, `latest` on npm, tags on `18862f4`.
