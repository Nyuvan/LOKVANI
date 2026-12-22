# Handoff — 2026-12-22 (independent review pass)

## Current state (latest pass)

Independent senior review of the Situation Practice milestone. No regressions in navigation, storage, retry or other practice modes were found; three confirmed issues were fixed:

- **Keyboard focus after Continue** (`src/features/practice/view.js`): the question heading now carries `id="scenario-question" tabindex="-1"` and receives focus after Continue, category switch, mode switch to Situation Practice, and reset; focus had previously fallen to `<body>` on every question. Feedback focus after answering was already correct. No visual change.
- **Feedback wording** (`src/features/practice/scenarioEngine.js`): the situation's expected register (“calls for … register”) and each expression's dataset label (“recorded as … register”) are now reported as separate things. Previously “Register needed: informal” could sit beside “the fitting expression is polite”, reading as a contradiction. Test updated to assert the new wording.
- **Scenario claim** (`src/data/scenarios.json`): elder-neighbour scenario now says “In many Indian neighbourhoods” (matching the linked entry) instead of “In this neighbourhood”.

## Verified (review pass, actually executed)
- `npm run validate:data` passed: 25 expressions, 13 slang, 5 atlas themes, 17 scenarios.
- `npm test` passed: 9 tests.
- `npm run build` passed (Vite 8.4.2, 25 modules).
- Headless Chrome via DevTools Protocol against `vite preview` (390×844 mobile emulation and 1280×900 desktop), no exceptions or console errors:
  - Situation Practice: 4 options, answer feedback headline/why/register contrast, options disabled after answering, focus on `#scenario-feedback`, Continue advances and now focuses `#scenario-question`.
  - Revision-first ordering: seeded state with two `lastWasCorrect:false` reviews showed both revision scenarios first after reload.
  - In-session retry: answering all 17 “All situations” scenarios wrong showed 17 unique scenarios then the first missed scenario again at position 18; reset clears “Need revision” to 0.
  - Persistence: after answering and reloading, contextual attempts/appropriate/accuracy, “Need revision” box and missed count restored from `lokvani_state_v1`.
  - Compatibility: pre-milestone state shape (no contextual counters, no `lastWasCorrect`) loads with defaults and Situation Practice renders; `#slang`→Explore, `#phrasebook`→Collection; Reveal mode reveals + shows 3 SRS buttons; MCQ answers and advances.
  - Layout: `scrollWidth === innerWidth` at 390 px on Explore, Collection, Practice, About and at 1280 px on Practice.
  - Category filter “Respectful” shows 4 options.

## Not verified (review pass)
- Real touch devices, Safari/Firefox, screen-reader announcements (VoiceOver/NVDA) — only focus movement was observed programmatically, not spoken output.
- Explore search/filter, expression inspect, save/notes, speech fallback were not re-exercised.
- Storage quota/private-mode failure paths not exercised in a browser (unit-level behaviour unchanged).
- Linguistic review of scenario framings beyond the linked entries' guidance remains a human task; scenarios stay labelled illustrative.

---

# Handoff — 2026-12-22 (Situation Practice milestone)

## Current state (Situation Practice pass)

Practice's "Match to Situation" mode is now **Situation Practice**: 17 illustrative scenarios in `src/data/scenarios.json` (friends & casual, family, classroom & college, workplace, respectful), each built only from the linked entries' register guidance, with one correct expression, three curated distractors, and a written reason each distractor does not fit. Feedback shows appropriate/not-appropriate, why, a register/intent contrast against the chosen option, the best fit's meaning and `whenToAvoid`, and a retry note. A category filter and contextual progress line (attempted / appropriate / accuracy / needing revision) are inside the mode; the stats bar gained a "Need revision" box.

Logic lives in `src/features/practice/scenarioEngine.js` (pure, unit-tested): revision-first queue ordering, option building, feedback evaluation. Storage (`src/js/storage.js`) gained `lastWasCorrect` on review records plus `contextualAttempts`/`contextualCorrect` counters and derived `incorrectIds`/`needingRevisionIds` — same `lokvani_state_v1` key, same single SRS scheduler; old records without `lastWasCorrect` are not flagged until their next attempt. Missed scenarios re-queue in-session after the remaining scenarios, like other modes. `scripts/validate-data.js` now also validates scenario links, the five categories, register values, and the mandatory `illustrative` label.

## Verified (latest pass)
- `npm run validate:data` passed: 25 expressions, 13 slang, 5 atlas themes, 17 scenarios.
- `npm test` passed: 9 tests (3 pre-existing storage + 6 new scenario/storage tests).
- `npm run build` passed (Vite; 25 modules transformed).
- Headless Chrome (`--dump-dom`, `#practice`): Practice view rendered including the Situation Practice chip; no JavaScript console errors (only macOS display-link noise from headless Chrome itself).

## Not verified (latest pass)
- No interactive browser click-through of answering a scenario, category filtering, or mobile/desktop layout in a real browser; situation interaction is covered by engine/storage unit tests plus the headless initial render only.
- Keyboard/screen-reader behaviour of the new feedback focus move was not exercised with assistive tech.
- Linguistic correctness of the new scenario framings beyond the linked entries' existing guidance was not independently reviewed; they are labelled illustrative.

---

# Handoff — 2026-12-22 (earlier pass)

## Current state

The uploaded project was extracted and modified in the working copy. The primary navigation is now Explore, My Collection, Practice, and About & Sources. Slang/Hinglish content is included in Explore, and atlas lenses appear below the Explore expression list. Old route hashes are redirected for compatibility. Feature renderers now live under `src/features/`.

Practice selection now uses a session queue so incorrect/Again items are retried after the remaining queued items. Distractors use Fisher–Yates shuffling and duplicate idiomatic meanings are filtered. A data validator and three storage tests were added.

## Verified
- JavaScript syntax check passed for every source JS file and `vite.config.js`.
- All relative JS imports resolve to files in the project.
- `npm run validate:data` passed: 25 expression entries, 13 slang entries, 5 atlas themes.
- `node --test` passed: 3 tests.

## Not verified
- `npm run build` did not run because Vite was not installed in the environment. `npm ci` timed out, and offline install failed because the Vite 8.4.2 tarball was not cached.
- No browser runtime or responsive/accessibility QA was available in this pass.
- Linguistic correctness and source provenance have not been independently re-researched; existing evidence labels were preserved.

## Next action

On a machine with npm registry access, run `npm ci`, then `npm run validate:data && npm test && npm run build`. After a successful build, open the app at mobile and desktop widths and test the flows listed in `TASKS.md` before deploying.
