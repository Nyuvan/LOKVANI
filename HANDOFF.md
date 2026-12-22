# Handoff — 2026-12-22 (Milestone 7: submission readiness, docs only)

## Milestone 7 (latest) — demonstration/submission pack

Created `SUBMISSION_REPORT.md` (problem, objectives, how it works, architecture, features, learning methodology, evidence/research limitations, future work), `DEMO_SCRIPT.md` (timed ~5-minute demo ending with the pending-review honesty line, plus recovery notes), `TEACHER_QA.md` (14 likely questions — AI: none; human verification: none yet; testing: 37 automated tests + developer browser QA, no learner testing), and `PRESENTATION_OUTLINE.md` (9 slides). README gained a Submission documents section. No code, data, or review statuses changed; all claims cross-checked against README/ARCHITECTURE/AUDIT and the dataset counts (38 entries, 17 scenarios, 11 alternative groups, 37 tests).

---

# Handoff — 2026-12-22 (Milestone 6: presentation polish)

## Milestone 6 (latest) — targeted polish after screenshot/CDP inspection

Inspected the committed Milestone 5 tree (clean, `7398756`) at 390×844 / 768×1024 / 1440×900. No horizontal overflow at any size (earlier screenshot clipping was a headless `--window-size` DSF artifact; CDP emulation measurements are authoritative), navigation/focus-visible/skip-link/reduced-motion CSS already sound. Three evidence-based fixes applied, nothing redesigned: (1) `--accent` darkened #b8523a→#ac4a31 (4.41→5.02:1 on paper; white-on-accent 4.88→5.56:1) and `--sage` #5d6f5e→#526452 (4.49→5.3:1) so small terracotta/sage text meets AA; (2) `@media (pointer: coarse)` gives buttons/chips/options/nav/menu-toggle a 44px minimum height (verified 44px under CDP coarse-pointer emulation; desktop unchanged); (3) Explore's two `scrollIntoView({behavior:"smooth"})` calls now use `auto` under `prefers-reduced-motion`. Full journey QA (search→inspect अच्छा→save→Practice-this-expression→Situation Practice answer→Learning Hub→Collection→About→reload persistence) passed at all three sizes with zero console errors/exceptions and no overflow; `validate:data`, 37 tests, and build all pass. No linguistic data, review statuses, storage schema, or features changed.

---

# Handoff — 2026-12-22 (Milestone 5: validation framework, docs only)

## Milestone 5 (latest) — real-world validation framework, nothing validated yet

Documentation-only pass (`research/`): `VALIDATION_PROTOCOL.md` (fluent-speaker review design, convenience-sample guidance with explicit non-representativeness, neutral unprimed-then-review session flow, disagreement handling, teacher-approval gate before recruitment), `PARTICIPANT_CONSENT.md` (plain-language, no institutional-approval claim, optional audio/quotes, withdrawal), `SPEAKER_REVIEW_TEMPLATE.md` (per-expression form covering script→unsupported explanations, four-way verdict incl. "Cannot assess"), `LEARNER_TEST_PROTOCOL.md` (5–8 learners, six tasks; usability findings kept separate from linguistic validation), `EVIDENCE_REGISTER.md` (pre-filled from actual data: 38/38 `pending-human-review`, 4 named sources, 7 generic notes, zero reviews/learner tests recorded). **No code or data changed, no entry marked human-reviewed, no participants contacted.** Review-status schema extension (`reviewed-with-qualifications` / `needs-correction` / `insufficient-evidence`) is *proposed only* in VALIDATION_PROTOCOL §9 (two-stage, approval-gated) — not implemented. Next human steps are tracked as unchecked items in TASKS.md, starting with teacher approval.

---

# Handoff — 2026-12-22 (Linguistic Credibility milestone — independent-review corrections)

## Correction pass (latest, 2026-12-22)

All nine findings from an independent senior review were corrected; no features removed, no storage change, no new dependencies, nothing committed.

- **Speech sessions** (`src/js/speech.js`): module session counter + pending-wait handle. New request/Stop/re-render/navigation invalidates the prior session and clears pending `voiceschanged` waits; stale `onend`/`onerror` (incl. browser "interrupted" cancellation) can no longer overwrite current feedback or report as failure. Regression tests reproduce A-cancelled-then-B, stop invalidation, and superseded voice waits.
- **Lifecycle**: `renderResultsOnly()` (Explore) and Collection `render()` call `stopSpeech()` before replacing DOM; `main.js` `navigate()` stops speech before swapping views; DOM callbacks guard `isConnected`.
- **Collection**: per-card Listen/Stop/feedback via the shared `bindSpeechButton` (selector-parameterised), device-TTS disclosure on the page, fallback wording is now position-neutral ("transliteration shown with the entry").
- **Evidence validation**: `reviewStatus` mandatory+valid on every entry (still all `pending-human-review` — nothing marked human-reviewed). Claim detection unified in `scripts/claimCheck.js` (validator + tests import the same patterns): universal ("almost all age groups and regions", "almost any situation") and frequency ("very common", "widely documented/noted/considered/used", "extremely widespread", "common across/in urban…") patterns over entry language fields, scenario situation/whyCorrect/evidenceNote/distractor notes, and atlas text. The 24 current hits are acknowledged by exact field, printed as validator warnings, and queued in `AUDIT.md` §4 — unacknowledged new matches fail validation; stale acknowledgements fail tests.
- **Data/docs fixes**: `slang-jugaad` dropped the dead "see evidence note" pointer; `slang-bole-to` "below"→"above" (scope note renders above); sources render `publisher` + escaped https link (`rel="noopener noreferrer"`, non-https suppressed) and never an empty section; `AUDIT.md` §5 corrected to 7 generic grammar/dictionary notes + 2 named (*Teach Yourself Hindi*); §4 now lists every acknowledged claim incl. `slang-pakka`, `koi-baat-nahi`, `are-yaar` (Kachru), atlas themes and the classroom distractor note.
- **Tests**: evidence tests no longer snapshot all-pending/exactly-four-sources; register test calls `deriveRegisterOptions` (moved to `explorerEngine.js`, same helper the view renders); source-rendering test covers publisher/url escaping and empty-section suppression. 36 tests total.

### Verified (correction pass, actually executed)
- `npm run validate:data` — pass with 24 acknowledged-claim warnings listed.
- `npm test` — 36/36 pass. `npm run build` — pass.
- Headless-Chrome production-preview QA at 390×844 and 1280×900, zero console errors/exceptions: Explorer chips incl. `intimate` (isolates अबे), अच्छा source + pending note, मस्त no source list; rapid Listen×2 + Stop and navigate-away-during-speech (to Practice/Learning Hub and back) with no errors; Collection per-card feedback (card 1 gets message, card 2 stays empty) + disclosure; Situation Practice (4 options, answer reveals feedback); Learning Hub; About evidence section; saved entries persist across reload; no horizontal overflow (390/390, 1280/1280).
- Not verified: audible TTS quality in headless Chrome (utterance errors there are handled as fallback — environment failure, not code failure), Safari/Firefox voices, real touch devices, screen readers. No human linguistic review performed; §4 queue unchanged in substance.

---

## Current state (Linguistic Credibility pass)

Enhancement-only pass; no features removed, no storage change, no new dependencies. Headline: a structured audit (`AUDIT.md`) plus an explicit, validator-enforced evidence model, with fixes limited to what the audit confirms.

- **Audit** (`AUDIT.md`): scripted + manual inspection of all 38 entries and 17 scenarios. Confirmed sound: Devanagari headwords throughout, no duplicate glosses, internally consistent register/use guidance, scenario same-register distractors are all intent mismatches with written explanations, evidence-label conventions hold (30 documented / 6 illustrative / 2 variable; scenarios uniformly illustrative). Flagged for fluent-speaker review (left as written, all entries now `reviewStatus: "pending-human-review"`): regional associations (`slang-abe` North Indian / male-peer claims, `slang-bole-to` Bambaiya), frequency adverbs ("very common", "extremely widespread", "widely observed"), generational labels ("Gen Z" etc.), and the slang/expressions field asymmetry (12 slang entries without literal glosses — not invented).
- **Evidence model**: optional `sources[]` on exactly the 4 entries whose existing notes name a work (`accha`, `zara-batana` → *Teach Yourself Hindi*; `slang-jugaad`, `slang-timepass` → *Oxford English Dictionary*); no publishers/URLs added where the dataset supplies none. Explorer lists sources only when present plus a one-line pending-review note; About gained a plain-language evidence/review/speech section. Validator now schema-checks `sources`/`reviewStatus` and rejects universal-geography phrases ("across India", "pan-India", "most Indians", "across North India", …) in user-facing fields.
- **Claim softening (3, audit-confirmed unsupported):** `slang-bole-to` nationwide-recognition claim, `slang-jugaad` "across North India" scope, `manage-ho-jayega` "urban India" geography — each narrowed to what the entry's own evidence supports.
- **Speech** (`src/js/speech.js`): pure exported `pickHindiVoice` (exact `hi-IN` → any `hi-*`), one-time ≤900 ms wait for `voiceschanged` when the voice list is empty before transliteration fallback, exported `stopSpeech`, Stop button in the detail toolbar enabled only while speaking, and honest labelling ("browser Hindi voice (device text-to-speech — not a native-speaker recording)") in the toolbar aria-label and feedback hint. No audio files, no fabricated recordings, no listening-quiz duplication (the existing recall challenge already covers listen-then-answer learning value via the adjacent Listen button).
- **Explore register filter** now derived from data — the `intimate` register (`slang-abe`) was previously unreachable by filtering.

## Verified (credibility pass, actually executed)
- `npm run validate:data` passed, including new sources/reviewStatus/claim checks.
- `npm test` passed: 30 tests (6 new: evidence schema + exact 4-entry source set, banned-claim scan over entries and scenarios, Devanagari/gloss-uniqueness/register vocabulary, voice-picker precedence, unsupported-speech and no-Hindi-voice fallbacks).
- `npm run build` passed (29 modules).
- Headless Chrome via DevTools Protocol at 390×844 and 1280×900, zero console errors/exceptions:
  - Register chips now include `intimate`; selecting it shows exactly 1 entry (अबे) with detail focused.
  - अच्छा detail shows the *Teach Yourself Hindi* source and the pending-review note; जुगाड़ (slang-jugaad) shows its Oxford source; मस्त (slang-mast, no sources) shows no source list — no empty section, no horizontal overflow (390/390, 1280/1280).
  - Listen in headless Chrome: graceful "Audio playback failed in this browser. Refer to the transliteration guide above." with Stop correctly disabled after the failed start (headless Chrome reported 199 voices but utterance errored — treated as environment failure, not a code failure).
  - Learning Hub, Practice (Situation Practice 4 options), Collection, About (new evidence section present) all render; saving अच्छा persists across reload.

## Not verified (credibility pass)
- **No fluent-speaker/human linguistic review was performed** — every entry remains `pending-human-review`; AUDIT.md §4 is the review queue. Nothing in this pass should be read as independent verification.
- Actual audible Hindi TTS playback quality (headless utterance errored; device-dependent), Safari/Firefox voices, real touch devices, screen-reader speech.
- Transliteration accuracy and Hindi grammar beyond the scripted consistency checks — precisely the human-review backlog.

---

# Handoff — 2026-12-22 (Learning Hub milestone)

## Current state (Learning Hub pass)

LOKVANI now has a fifth destination, **Learning Hub** (`#learn`, linked in desktop/mobile nav and footer), built entirely on the existing state — no new scheduler, counters, or progress store:

- `src/js/storage.js`: practice records now append `{at, expressionId, correct}` to a capped (365) `practice.activity` log inside the single `recordPracticeResult` path (reset clears it); a new uncapped `exploredIds` set complements the capped recent-history list (legacy state seeds it from history); a one-shot `exploreFocusId` preference mirrors the existing practice-focus launch pattern. `getLearningData()` snapshots stats + explored/saved/activity for the Hub. Same `lokvani_state_v1` key, legacy-safe defaults everywhere.
- `src/features/learn/learningEngine.js` (pure): honest classifications (attempted / remembered = 2+ attempts & last correct / mastered = 3+ attempts, last correct, interval ≥7d / struggling), transparent due-priority scoring (overdue days, misses, last-wrong, staleness) over the existing review records, stats derivation (explored/saved/attempts/accuracy/due, last-7 vs prior-7 activity trend — "insufficient history" unless both windows have attempts — hardest, becoming-easier, recent activity), daily-session construction (due-first; ≤3 recall + ≤2 situation questions; new expressions when nothing due) and evaluation delegating to the existing scenario/recall engines, and pathways computed from scenario categories + recorded register (everyday, academic, workplace, respectful, code-switching).
- `src/features/learn/view.js`: overview stat boxes with definitions footnote, "Start today's session" in-page runner (progress label, focus to question on advance and to feedback on answer, completion summary with missed-expression Review/Inspect actions), prioritised due list with Review (→ Practice reveal on that expression) and Inspect (→ Explore on that expression) launches, progress section, and pathway chips that open expressions in Explore.
- `index.html` nav/footer, `src/js/main.js` route, Explore's one-shot focus consumption, `AGENTS.md` destination list (four → five).

## Verified (Learning Hub pass, actually executed)
- `npm run validate:data` passed (25 expressions, 13 slang, 5 atlas themes, 17 scenarios, 11 alternative groups).
- `npm test` passed: 24 tests (9 new in `tests/learn.test.js`: classification thresholds incl. legacy records, queue prioritisation, empty/legacy stats without fabricated trends, two-window trend, single-recording-path activity/counters, explored-set accumulation beyond capped history, session construction quotas + new-expression fallback, session completion without duplicates, pathway membership).
- `npm run build` passed (Vite 8.4.2, 29 modules).
- Headless Chrome via DevTools Protocol at 390×844 and 1280×900, zero console errors/exceptions:
  - Fresh profile: Hub shows "Nothing recorded yet" empty state with Explore/Practice actions, no session button, all five pathways listed, Learning Hub marked current in nav, no overflow.
  - Seeded existing state (due suniyega/अच्छा, mastered बिल्कुल, activity across two weeks): boxes read Explored 4/38, Saved 1, Attempts 11, Accuracy 64%, Due 2, Remembered·Mastered 1·1; due list leads with the overdue repeatedly-missed expression with its reason; trend line computed "33% → 100%".
  - Session: started from due queue (1 recall + 1 situation), answered both, focus moved question→feedback→question, summary "1 of 2" with the missed expression's Review/Inspect actions.
  - Persistence: after completing the session and reloading, attempts 11→13, activity log 5→7, due count dropped as expected, stats restored.
  - Pathway chip (बिल्कुल) opened Explore focused on बिल्कुल; Practice modes and Situation Practice intact (4 options); desktop nav shows all five destinations; no horizontal overflow at either width.

## Not verified (Learning Hub pass)
- Real touch devices, Safari/Firefox, screen-reader spoken output (focus movement observed programmatically only).
- Session with the full 5-question mix (seeded due queue produced 2 questions; quota/delegation paths are unit-tested).
- Long histories (activity cap trimming, many-week trends, >365 entries) — logic unit-tested at small scale only.
- Linguistic/course-design review of pathway groupings beyond their mechanical derivation from scenario categories and recorded register.

---

# Handoff — 2026-12-22 (Contextual Expression Explorer milestone)

## Current state (Explorer pass)

The existing Explore detail panel is now the **Contextual Expression Explorer** (no new navigation destination): actual meaning (with the example dialogue captioned as illustrative), tone & register with recorded register and limitations/situations where the entry has them, when to use / when not to use, common misunderstandings derived only from the entry's own fields (literal-vs-conversational trap, `whenToAvoid`, multi-register variants, scope limitations), "Same job, different fit" alternatives from curated groups in `src/data/alternatives.json` (each note built from the alternative's recorded register/intent/`whenToUse`, clickable to inspect that expression), the existing same-form register comparisons, and one recall challenge per expression. Recall challenges reuse the expression's Situation Practice scenario for the 17 expressions that have one; the other 21 get a description-matching challenge whose options are verbatim `whenToUse` texts from the dataset. Answers show register/intent feedback, move focus to the feedback heading, and record through the existing spaced review (scenario-kind answers also increment contextual counters). Detail actions: Listen (existing speech), Save to Collection (existing), "Try its situation" (scenario expressions only) and "Practice this expression", both launching Practice via a one-shot storage preference that Practice consumes and clears on first render — scenario launches open Situation Practice on that scenario, expression launches put that expression first in Reveal.

New/changed code: `src/features/explore/explorerEngine.js` (pure helpers), `src/data/alternatives.json` (11 groups covering all 38 entries), `src/components/expressionCard.js` (detail markup), `src/features/explore/view.js` (recall state + actions), `src/features/practice/view.js` (consume launch focus), `src/js/storage.js` (`setPracticeFocus`/`consumePracticeFocus`, legacy-safe defaults), `src/js/main.js` (passes scenarios + alternative groups to Explore), `src/styles/main.css` (detail sections), `scripts/validate-data.js` (alternative-group coverage), `tests/explorer.test.js` (6 tests).

## Verified (Explorer pass, actually executed)
- `npm run validate:data` passed: 25 expressions, 13 slang, 5 atlas themes, 17 scenarios, 11 alternative groups.
- `npm test` passed: 15 tests (9 prior + 6 explorer/storage-focus).
- `npm run build` passed (Vite 8.4.2, 27 modules).
- Headless Chrome via DevTools Protocol at 390×844 (and overflow check at 1280×900), zero console errors/exceptions:
  - Default detail (अच्छा) shows all sections, 3 alternatives, 3 misunderstandings, description-kind recall with 4 verbatim options; no horizontal overflow.
  - Answering recall wrong shows "belongs to a different expression" feedback, focus on `#recall-feedback`, options disabled, review record created with `lastWasCorrect:false`, contextual attempts unchanged (0).
  - Save toggle from detail persists `saved: {accha}` and updates `aria-pressed`.
  - Clicking an alternative inspects that expression in place.
  - "Try its situation" for सुनिएगा lands in Practice with Situation Practice pressed on the classroom-professor scenario.
  - "Practice this expression" for बिल्कुल lands in Reveal with बिल्कुल first; revisiting Practice afterwards shows the focus preference cleared to null.

## Not verified (Explorer pass)
- Real touch devices, Safari/Firefox, screen-reader spoken output (focus movement was observed programmatically only).
- SpeechSynthesis playback itself (button wiring exercised only insofar as rendering; no Hindi voice guaranteed in headless Chrome).
- Recall challenge for a scenario-backed expression answered in the detail panel (scenario kind) was unit-tested, not clicked through; description kind was clicked through.
- Human linguistic review of the new alternative groupings beyond the linked entries' stated intents; groupings are presented as dataset organisation, and each note quotes the alternative's own recorded guidance.

---

# Handoff — 2026-12-22 (independent review pass)

## Current state (review pass)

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
