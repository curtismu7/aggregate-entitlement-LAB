# Final UI conversion: aggregate-entitlement-LAB

**Date:** 2026-12-05
**Standard:** AI-DEMO-Standalone `da1b968c1eb3b4824cc2a685fb261a6a5669a052` (`docs/specs/2026-11-29-final-ui-standard.md`)
**Tier:** 2 — colleague-facing Tester
**State:** implementation and local verification complete; independent review, owner visual approval and merge remain outstanding. No push, PR, Real/tenant operation, deployment or merge has been performed.

Classification: Agent run **none** · business Stories **yes** · shared Story-run overlay **none** · conversational flow **none** · take/e2e suite **none**. This is a gateway Tester: its Stories are guided talk-track pages and guided operations, not a conversational agent. No shared/chat package, Motion dependency or new Agent-run UI was added.

## Delivered

- [x] **1 Conventions and dependencies:** existing loopback/Host/Origin protection, write-only keys, zero-outbound Mock, Real lock, release-claim language, diagram data and gateway contracts remain intact. No runtime dependency was added.
- [x] **2 Palette and shared packages:** the immutable shared stylesheet, TopMenu, ModeModal, FloatingDialog, gateway-trace, run-observability and JSON palette are pinned and verified. TopMenu carries only PR #913's `A−, smaller text` / `A+, larger text` label change, copied byte-for-byte; no #865/#868/#874/#887 delta is included.
- [x] **3 Shared header:** one row at desktop/compact widths, neutral Mock/Real selection, one View menu, Present, Help, Reset, version and reachable Shelf. The lab-owned `FinalTopMenu` wraps the frozen package for this app's navigation and release-info actions. It preserves the phone Menu trigger, marks hidden sibling copies inert, reconciles the conditionally mounted sheet, restores visible focus after Escape/navigation/resize and removes a hidden desktop sheet from layout.
- [x] **4 Honest mode dialog:** the shared ModeModal waits when mode is unavailable, says Mock/Real and UNVERIFIED facts correctly, and closes with Got it or Escape. The persistent release-claim notice remains separately visible. Unconfigured Real remains locked and clicking it explains the owner setup rather than sending a request.
- [x] **5 Agent run:** N/A; no existing agent-run package or UI was removed or simulated. Diagram Simulate, movable boxes and Reset remain intact.
- [x] **6 Story:** shared overlay N/A. Existing business Stories, their talk track and Present navigation remain working; the AirGuard Airlines default was rechecked.
- [x] **7 Ping product names:** existing lab-owned labels and product claims were retained; no protected component text was edited for naming.
- [x] **8 Default vertical:** Stories/Guided steps retain the airline default; no unrelated vertical/content change was made.
- [x] **9 Take/e2e:** no repository take or e2e harness exists. Isolated production-Chromium Mock verification was used instead; its harness and evidence are outside this repository.
- [x] **10 Metadata:** generated content pack validates without drift. README, CLAUDE.md and shelf registry semantics needed no change. No submodule or shared-source change belongs to this conversion.
- [x] **11 Verification:** the commands and actual results below are the gate, not an assertion that unrelated fleet checks are green.
- [x] **12 Browser walk:** production Chromium exercised desktop, compact and phone shell states in both themes; resize/focus, hidden-copy behavior, View, Shelf, Present, Stories, Limits, Mock refusal/traces/observability, diagrams, dialogs and long/empty states. Screenshots and machine-readable results were inspected outside the repo.
- [ ] **13 Independent review:** pending a clean, locally green committed head. Exit only after main-session review returns CLEAN; owner visual acceptance and merge are separate.

## Canonical and lab-owned boundaries

The conversion record does not re-publish shared sources or change UI-STANDARD-STATUS.md. The protected run-observability stylesheet remains byte-identical, including line 86:

```css
.ro-chain-missing { color: var(--muted); font-style: italic; }
```

Rendered run-observability labels, borders, stripes and italic are normalized only by app-owned overrides in `web/src/app.css`. The canonical stylesheet SHA-256 is `fef47ebc0119cddddfbfaae91c3d321bfb5156a8278e7db9c78e9cc35bd84921`; the #913 TopMenu JSX SHA-256 is `f06137b92845741333e8777ef3087db3134e51855cacbfa77adfb701c682be65`. `scripts/frozen-ui.test.mjs` verifies the package-authored hashes, and CI obtains the stylesheet oracle from the immutable snapshot URL rather than `main`.

The old `web/src/top-menu/top-menu.css.sha256` is replaced by the package-authored `top-menu.sha256`. The carried gateway-trace pin gives the server file as `../../../server/src/gatewayTrace.js`; its local test now understands that package-relative spelling while retaining the exact cryptographic hash and vendored bytes. The local forbidden-file scanner skips already deleted tracked files instead of aborting on one before a commit.

## Production browser evidence

The server uses isolated HOME, `STANDALONE_ENV=/nonexistent/none`, `SHELF_URL=https://local.ping-devops.com:8443/demo-shelf`, and loopback-only port 7899; `/api/info` reports `source: mock` and `realAvailable: false`.

External evidence directory:

`/private/var/folders/mr/z8wwjmr13c30csw2p9btb1q00000gp/T/opencode/final-ui-nine/aggregate-entitlement/`

- `production-walk.py`, `production-walk.json`: **59/59 checks**; zero violations in both scoped axe audits; no browser runtime errors or external product requests. Axe 4.10.3 is evaluated only in the DevTools test context because the app's production CSP correctly rejects inline test-script insertion; shipped CSP and dependencies are unchanged.
- `final-1600-light.png`, `final-1280-light.png`, `final-900-light.png`, `final-375-light.png`; focused light/dark header and phone-sheet captures; gateway light/dark, Stories, Present, Limits and modal captures. Desktop and compact headers remain one row, at most 64px (measured 43px at 1600/1280, 59px at 900, 47px at 375), with no horizontal overflow.
- Phone checks cover the initially mounted sheet's dialog semantics, keyboard navigation, inert hidden Shelf/nav copies, pointer-operable Menu, Escape, navigation/focus restoration, close/reopen, and phone-to-desktop reconciliation. `desktop-hidden sheet not rendered` failed against the initial adapter; red evidence and the passing rerun are retained. Brand-size removal is followed by another final-tree production walk before commit.
- Desktop Shelf is tabbable and points to the standard lab-proxy Shelf; phone Sheet Shelf is interactive and non-inert. No hardcoded app fallback was introduced: `/api/shelf` supplies the configured URL, and a null response hides it. The compose integration supplies `SHELF_URL`.

## Local gate (Air unavailable; local Node v26.8.2 fallback)

Run from this repository unless noted:

```bash
npm test
npm run build
HOME=<isolated> STANDALONE_ENV=/nonexistent/none PORT=7890 npm run doctor
npm run content-pack
node scripts/frozen-ui.test.mjs  # included in npm test; standalone if needed
bash /Users/cmuir/Development/AI-DEMO-Standalone/scripts/check-pins.sh .
STANDALONE_UI_CANONICAL=<snapshot>/standalone-ui.css bash scripts/check-ui-standard.sh
node /Users/cmuir/Development/AI-DEMO-Standalone/scripts/check-ui-patterns.mjs \
  --root /Users/cmuir/Development/AI-DEMO-Standalone-wt/final-ui-nine \
  --app aggregate-entitlement-LAB --canonical <snapshot>/standalone-ui.css
gitleaks detect --source . --redact --no-banner -v
bash scripts/check-no-ai-attribution.sh
actionlint -no-color .github/workflows/ci.yml
node server/test/demo-kit-conformance.mjs . --tier=Tester --new
git diff --check
python3 <external-evidence>/production-walk.py
```

Measured results on the review-repaired final working tree: `npm test` **173 server tests + 256 web tests (20 files) + 18 script tests passed, 0 failed**; build PASS (Vite, 243 modules); doctor PASS (Node, bind, Real setup, free port); content pack valid with no diff; package pins OK; immutable stylesheet oracle and pin OK; gitleaks 8.30.1 no leaks; no-attribution zero findings; actionlint and `git diff --check` clean; conformance **13 PASS, 0 failed, 2 advisory warnings** (k8s/manifests and MODE switch); UI patterns **3/3 clean enforced pages, 0 failing**.

The review-repaired final-tree production walk passed **72/72**, zero axe violations in both scopes, no browser error and no external product request. Removing local brand overrides initially caused a **72px failing header at 375px** after the View/theme sequence (`red-brand-canonical-375.png`). The app-owned phone layout now keeps the brand and Menu while the sheet carries mode and actions; no brand font-size override or B1 suppression was reintroduced. The final measured header heights are **43 / 43 / 59 / 47px** at 1600 / 1280 / 900 / 375. The canonical brand sizes, phone sheet, screenshots and axe results were reinspected after that fix. The exact committed-head gate follows this record.

### Review repair at the successor head

The independent review reproduced adapter keyboard defects at `cfc7de6` and `5981c74`. New unit tests failed before the repairs: Release Notes stayed open after a phone-to-desktop resize and Escape; and, without the old test's manual first-item focus, immediate Shift+Tab after Menu opening moved focus to a hidden desktop control. Independent focused Chromium runs reproduced those failures before the fixes. The adapter captures Escape only for an active phone sheet, reconciles a desktop-hidden sheet without cancelling another dialog's event, and uses only visible non-inert sheet controls for both Tab boundaries. A guarded post-commit animation frame enters the newly child-mounted sheet at its first visible control, and backward Tab from the external Menu trigger or another outside-focus state is contained at the last control; queued opening frames are cancelled on close/unmount. The expanded walk confirms opening focus, immediate backward traversal, both endpoint directions, intermediate navigation, forced outside-trigger containment, Release Notes/View Escape, hidden-copy inertness and Menu-trigger restoration. No frozen TopMenu/ReleaseNotes bytes changed. The Shelf integration wording below also matches the actual boolean `shelf` prop and frozen `TopMenu` fetch route.

### Disclosed static-check results

- **Shelf static-check limitation — not suppressed or waived:** canonical `node /Users/cmuir/Development/AI-DEMO-Standalone/scripts/check-shelf-link.mjs --root /Users/cmuir/Development/AI-DEMO-Standalone-wt/final-ui-nine --app aggregate-entitlement-LAB` prints `SKIP aggregate-entitlement-LAB: no <TopMenu> in web/src`. `App.jsx` intentionally renders `<FinalTopMenu shelf={true} ...>`; its adapter passes props to the frozen `TopMenu`, which fetches `GET /api/shelf` and renders the returned Shelf URL. The checker excludes `top-menu/` directories and looks only for a literal `<TopMenu>` in app code, so it skips rather than checks this supported adapter. The actual link route, compose setting, target, keyboard focus and phone behavior are verified in production Chromium above. No shared/checker/meta edit, waiver, copied checker or alternate green result is included or relied upon in this lab.
- `check-css.sh` is **advisory, not passing**: its one enforced `FAIL` is the preserved canonical `.ro-chain-missing` italic above. It also reports frozen-package token-literal fallback/id-selector and unresolved-token notes. Do not edit those protected bytes to make the advisory green.
- `check-ui-patterns.mjs` retains advisory **T5** on the existing VerifyMark's three `0.8rem`/`0.7rem` sizes and **S1** findings in existing canonical/historical components; these are not claimed as conversion passes. Brand-size B1 was corrected by removing local overrides and relying on the frozen shared stylesheet, not by suppressing the rule.
- Fleet `check-drift.sh` compares against current shared `main`, not this conversion's frozen snapshot. It is therefore not used as evidence that immutable sources match the current main or that the canonical italic advisory passes. A separate scratch checker investigation is not part of this conversion or its evidence.

## Review focus and limits

Scrutinize `FinalTopMenu` mutation/inert/focus ordering, phone/desktop resize layout, ModeModal integration, immutable pins versus allowed package changes, and the rendered-only observability normalization. Confirm the release claims and locked Real behavior are unchanged and that the Shelf limitation is reported accurately.

No tenant/Real operation, Docker, deploy, submodule pin, shared/meta modification, merge or unrelated repair is included. Production browser evidence is Mock-only and does not verify a cloud/tenant integration. Owner visual approval remains required.

Parked: independent review, then authorized DRAFT PR/CI/status work, owner visual acceptance and merge.
Blocked: no app implementation blocker.
Expected red/advisories: only the explicitly disclosed Shelf false-skip and canonical/style findings above; no checker was skipped or weakened to conceal them.
