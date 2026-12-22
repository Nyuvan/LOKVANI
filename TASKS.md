# Tasks

## Completed in this pass
- [x] Consolidate navigation to four primary destinations.
- [x] Bring slang/Hinglish entries into the unified Explore view.
- [x] Move atlas lenses into Explore.
- [x] Preserve legacy hash routes with redirects.
- [x] Move feature renderers into feature-owned folders.
- [x] Replace random-sort distractor selection with Fisher–Yates shuffling and de-duplicate answer meanings.
- [x] Queue missed practice expressions for later retry in the current session.
- [x] Add dataset validation and storage tests.
- [x] Scope GSAP cleanup to the active animation context.
- [x] Replace random-distractor situation matching with curated Situation Practice (17 illustrative scenarios across friends, family, classroom, workplace, and respectful contexts) with register/intent feedback per alternative.
- [x] Track contextual attempts/correct/accuracy, ever-missed and needing-revision expressions in the existing local-storage practice state, reusing the existing spaced-repetition scheduling for retry.
- [x] Review pass: return keyboard focus to the situation question heading after Continue, category switch, mode switch and reset (previously dropped to `<body>`), and move focus to the feedback heading after answering.
- [x] Review pass: separate the situation's expected register from each entry's recorded register label in feedback wording, so the two vocabularies are not shown as one taxonomy.
- [x] Review pass: remove the localised “in this neighbourhood” claim from the elder-neighbour scenario (now “many Indian neighbourhoods”, matching the linked entry).
- [x] Contextual Expression Explorer in the existing Explore detail panel: actual meaning, tone & register, when/when-not-to-use, field-derived common misunderstandings, same-job alternatives (curated groups in `src/data/alternatives.json`, validated for full coverage), same-form register comparisons, and one recall challenge per expression.
- [x] Recall challenges reuse the expression's Situation Practice scenario where one exists, else match against verbatim dataset descriptions; answers feed the existing spaced review (contextual counters only for scenario-kind answers).
- [x] Detail-panel practice launching: “Practice this expression” / “Try its situation” via a one-shot, self-clearing storage preference consumed by Practice on first render; no new route added.
- [x] Learning Hub (`#learn`) as a fifth destination: honest overview stats (explored/saved/attempts/accuracy/due/remembered/mastered with stated definitions), empty state for new learners, and no fabricated trends for legacy state without an activity log.
- [x] Adaptive review prioritisation over the existing scheduler (overdue → repeatedly missed → last-answer-wrong → stale), with one-click Review (Practice) and Inspect (Explore) launches.
- [x] Daily session: ≤3 contextual-recall + ≤2 Situation Practice questions drawn due-first (new expressions when nothing is due), answered in-page through the existing engines and recorded via `recordPracticeResult`, ending in a completion summary with missed-expression follow-ups.
- [x] Progress insights from the capped activity log appended by the single recording path: last-7-days vs prior-week accuracy (both windows required), active days, hardest expressions, expressions becoming easier, recent activity.
- [x] Data-derived pathways (everyday, academic, workplace, respectful, code-switching) computed from scenario categories and recorded register, with per-pathway attempted/mastered counts and Explore launches.
- [x] Linguistic audit of all 38 entries + 17 scenarios recorded in `AUDIT.md` (consistent material / clarifications / fluent-review queue / unsupported claims / duplication), with every entry marked `reviewStatus: "pending-human-review"`.
- [x] Evidence model: optional per-entry `sources` only where the entry's own note names a work (4 entries; no invented publishers/URLs), validator schema + universal-geography claim rejection, sources shown in the Explorer only when present, plain-language evidence/review explanation on About.
- [x] Softened three unsupported geography claims (`slang-bole-to`, `slang-jugaad`, `manage-ho-jayega`) instead of rewriting flagged-but-unadjudicated material.
- [x] Speech quality: pure/testable Hindi voice picker, one-time wait for asynchronously loading voices before fallback, Stop control, and honest "device text-to-speech, not a recording" labelling with transliteration fallback.
- [x] Explore register filter derived from data (fixes unreachable `intimate` register).
- [x] Independent-review corrections: session-guarded speech (stale callbacks, pending voice waits, stop-on-rerender/navigation), shared per-card Listen/Stop in My Collection, mandatory `reviewStatus`, shared claim detection (`scripts/claimCheck.js`) over entries/scenarios/atlas with acknowledged pending claims printed as warnings and queued in `AUDIT.md` §4, source `publisher`/https rendering, corrected `slang-jugaad`/`slang-bole-to` references and `AUDIT.md` grammar-note count (7 generic + 2 named), de-brittled evidence tests + speech regression tests.

## Remaining verification / product work
- [ ] Install locked dependencies and run a production Vite build. _(Ran successfully in the Situation Practice and review passes on this machine; keep verifying on other machines.)_
- [ ] Browser-test desktop and mobile navigation, search/filter, expression inspection, saving/notes, speech fallback, and each practice mode. _(Driven via headless Chrome/CDP at 390×844 and 1280×900: Situation Practice answering, feedback, category filter, retry ordering, persistence across reload, legacy-state read, legacy hash redirects, Reveal and MCQ modes, no horizontal overflow, no console errors/exceptions. Still outstanding: search/filter, expression inspection, saving/notes, speech, real touch devices, Safari/Firefox.)_
- [ ] Test keyboard navigation and screen-reader announcements, especially comparison controls and practice feedback.
- [ ] Test local-storage unavailable/corrupt/quota-exceeded cases in a browser.
- [ ] Review expression-level evidence and references; schema validation does not verify linguistic truth or source quality.
- [ ] Conduct learner testing and measure whether users can choose context-appropriate expressions more accurately.
- [ ] (Low, from acceptance audit) Collection speech: starting playback on one saved card leaves another card's Stop enabled/feedback stale — sync Stop/feedback state across cards when a new playback session supersedes the old one.
- [ ] (Low, from acceptance audit) Atlas claim acknowledgements in `scripts/claimCheck.js` are theme-wide (`atlas:<themeId>`) rather than field-exact, and the key-format comment does not match; tighten to per-field keys if atlas text grows.
- [ ] (Low, from acceptance audit) Add a UI-level regression test for stop-speech-on-rerender/navigation (currently covered at unit level for the session mechanism plus manual browser QA only).
- [x] Milestone 5 validation framework (docs only, no data/code change): `research/VALIDATION_PROTOCOL.md` (fluent-speaker review + participant selection + collection + disagreement handling + review-status proposal), `research/PARTICIPANT_CONSENT.md`, `research/SPEAKER_REVIEW_TEMPLATE.md`, `research/LEARNER_TEST_PROTOCOL.md`, `research/EVIDENCE_REGISTER.md` (pre-filled from actual dataset: all 38 pending, zero reviews recorded).
- [ ] **Teacher approval for participant recruitment** — show the research/ documents to teacher/supervisor, confirm school requirements, file approval before approaching anyone (see VALIDATION_PROTOCOL §3). No institutional ethics approval exists or may be claimed.
- [ ] Recruit 4–6 consenting adult fluent Hindi speakers (convenience sample; limitations in VALIDATION_PROTOCOL §4); assign codes P1…; no names on forms.
- [ ] Pilot speaker review: 4 expressions × 2 participants; fix template; then first batch of 10 expressions (≥2 reviewers each); log every session in EVIDENCE_REGISTER same-day.
- [ ] Learner usability test: 5–8 consenting adult learners per LEARNER_TEST_PROTOCOL; keep findings separate from linguistic validation.
- [ ] Decide on the proposed reviewStatus schema extension (VALIDATION_PROTOCOL §9) only after real reviews exist; until then no dataset status changes.
- [x] Milestone 7 submission readiness (docs only): `SUBMISSION_REPORT.md`, `DEMO_SCRIPT.md` (~5 min), `TEACHER_QA.md`, `PRESENTATION_OUTLINE.md`; README links them. Verified five destinations + journey, validation/tests/build; git diff inspected. No features, data, or review statuses changed.
- [x] Milestone 6 presentation polish (targeted fixes only): darkened `--accent` (#b8523a→#ac4a31, 4.41→5.02:1 on paper) and `--sage` (#5d6f5e→#526452, 4.49→5.3:1 on sage-soft) to meet AA for small text; `@media (pointer: coarse)` 44px minimum touch targets for buttons/chips/options/nav (desktop density unchanged); Explore `scrollIntoView` now respects `prefers-reduced-motion`. Verified by CDP journey QA at 390×844 / 768×1024 / 1440×900 (find→inspect→save→practise→progress→all destinations→reload persistence, no overflow, no console errors) plus coarse-pointer emulation (44px targets).
