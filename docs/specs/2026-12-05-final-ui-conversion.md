# Aggregate entitlement final UI conversion spec

**Status:** draft **Owner:** curtismu7 **Tier:** 2 (colleague-facing Tester)

## Goal
Bring the existing Entitled listing, Stories, Limits, diagram and presenter controls to the final shared shell and visual standard without changing the gateway simulation, Real-mode behaviour or release-claim wording. Keep every vendored package at AI-DEMO-Standalone `da1b968c1eb3b4824cc2a685fb261a6a5669a052`, with only TopMenu's #913 `A−, smaller text` / `A+, larger text` labels added.

## Acceptance criteria (each one a runnable check)
1. A regression test verifies vendored file hashes using package-authored pins and verifies CI's stylesheet oracle names the immutable snapshot, not `main`; files match that snapshot byte-for-byte except the two verified TopMenu labels.
2. Browser and component checks show one header row at 1600, 1280 and 900px, at most 64px high; navigation, neutral Mock/Real, Present, View, Help and Shelf remain reachable at compact widths and in the phone sheet. Old test ids are absent.
3. The shared mode modal waits for mode information, states the correct Mock/Real and UNVERIFIED facts, works with Got it and Escape, and does not hide the existing persistent release-claim notice.
4. Only the View menu controls theme and text size. Desktop Shelf is interactive and tabbable; hidden copies are inert. Resize with the phone sheet open reconciles state, and Escape or sheet navigation returns focus to a visible control. Regression tests fail against the old implementation.
5. Existing Mock gateway, trace, observability, diagram, Stories, Limits and Present flows keep working; `/api/shelf` remains available. This lab has no Agent run, conversational flow, shared Story-mode overlay or take, so those steps and Motion are N/A.
6. Production Chromium verifies Mock through an isolated HOME, nonexistent settings path and free port; `/api/info` reports Mock. Screenshots at desktop/compact/phone in both themes, empty/long-name states, keyboard, resize and axe checks are saved outside the repo and inspected.
7. Node 26 local gate includes tests/build/doctor/content-pack/pins/frozen UI standard and patterns/gitleaks/no-attribution/actionlint/diff check/conformance. Every new fix has failing-first evidence; no unrelated baseline failure is repaired.
8. The conversion record and DRAFT PR disclose canonical T5/S1 findings and the canonical run-observability italic. App-owned CSS normalizes rendered type, stripes and italic without editing canonical bytes. `check-css.sh` is advisory here, not claimed as passing or used as a conversion gate.
9. Independent review of the committed diff returns CLEAN before push; after authorization, a DRAFT PR has fresh required green checks and only this lab's UI-STANDARD-STATUS.md row changes.

## Unhappy paths
- Unknown/unavailable Real remains locked with its existing setup reason and refused 409 flow; no tenant request is made.
- Modal remains closed while mode information is unavailable; switching mode reopens an honest modal once per mode/session.
- Blocked storage falls back to defaults. Long names wrap without sideways overflow. Reset and mode changes preserve the current gateway contract.
- Phone-to-desktop resize leaves no invisible focused element or inert visible Shelf/Nav copy.
- A dependency needs no frozen-network access in Mock; tests retain the existing outbound-call guards.

## Out of scope
Real/tenant calls, deploy/Docker/submodule/shared/other-PR edits, merging, shared chat or new Agent-run UI, Flow enablement, hand-built Story wiring, video recording, unrelated red fixes. No Motion dependency is added because neither `motion` nor `diagram-kit/animation` is vendored or imported.

## Protected / must not break
Loopback/Host/Origin protection, write-only agent keys, zero outbound Mock, Mock/Real API behaviour, release claims, diagrams and movable boxes, JSON and trace evidence, airline default, gateway/observability records, session privacy.

## Verification plan
Record baseline locally (Air timed out; Node 26.8.2 fallback), write regression tests before each fix, vendor only from the frozen commit with package pin commands, then run the full local gate and isolated production Chromium. Save a SHA-256 patch for the independent reviewer. Stop for review; only on CLEAN push and open the DRAFT PR, wait for its required checks, update the lab's own status row, stop the isolated server and report. No owner deploy or merge.
