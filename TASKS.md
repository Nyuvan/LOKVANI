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

## Remaining verification / product work
- [ ] Install locked dependencies and run a production Vite build. _(Ran successfully in the Situation Practice and review passes on this machine; keep verifying on other machines.)_
- [ ] Browser-test desktop and mobile navigation, search/filter, expression inspection, saving/notes, speech fallback, and each practice mode. _(Driven via headless Chrome/CDP at 390×844 and 1280×900: Situation Practice answering, feedback, category filter, retry ordering, persistence across reload, legacy-state read, legacy hash redirects, Reveal and MCQ modes, no horizontal overflow, no console errors/exceptions. Still outstanding: search/filter, expression inspection, saving/notes, speech, real touch devices, Safari/Firefox.)_
- [ ] Test keyboard navigation and screen-reader announcements, especially comparison controls and practice feedback.
- [ ] Test local-storage unavailable/corrupt/quota-exceeded cases in a browser.
- [ ] Review expression-level evidence and references; schema validation does not verify linguistic truth or source quality.
- [ ] Conduct learner testing and measure whether users can choose context-appropriate expressions more accurately.
