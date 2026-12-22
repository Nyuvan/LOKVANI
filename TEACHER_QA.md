# LOKVANI — Likely Teacher Evaluation Questions (with accurate answers)

Short, honest answers. If you don't know, say so and offer to check — never
invent. ("Not done yet" is a complete answer when it's true.)

**1. What problem does LOKVANI solve?**
Dictionaries translate word-for-word but don't teach tone, politeness,
register, or code-switching — the things that decide whether an expression is
appropriate. LOKVANI explains everyday Hindi/Hinglish expressions in context
(meaning in conversation, when/when-not-to-use, alternatives, register
variants) and lets learners practise contextual choice, not just recall.

**2. What technologies did you use, and why vanilla JavaScript instead of a framework?**
Vite + vanilla JavaScript ES modules + CSS + JSON, with GSAP as the only
dependency (animation). The app is small, local-first and content-driven;
a framework would add build/runtime complexity without benefit, and the brief
froze the lightweight stack. Routing is hash-based (`#explore` etc.) in a
persistent shell.

**3. Is there AI in the website?**
No. There is no AI, no API calls, and no backend. All content is a static
local JSON dataset; feedback text in Practice/Explorer is assembled from
fields already recorded on entries. The Listen button uses the *browser's
built-in* Hindi text-to-speech voice if installed — labelled in the UI as
device speech, not a recording, and never presented as AI or native audio.

**4. Where does the linguistic content come from? Is it verified?**
Entries were authored for this project and then audited (`AUDIT.md`): 30 are
labelled documented, 6 illustrative, 2 variable. Only 4 entries name a real
published source (*Teach Yourself Hindi* ×2, *Oxford English Dictionary* ×2);
no publishers/URLs were invented. **No entry is human-verified**: all 38
carry `reviewStatus: "pending-human-review"`, shown on every entry. A
complete protocol for fluent-speaker validation and learner testing exists in
`research/` but has not been run — it needs teacher approval first.

**5. How do you stop the data from containing false claims?**
Three layers: (1) an audit (`AUDIT.md`) that flagged and softened unsupported
claims and queued the rest for reviewers; (2) `npm run validate:data`, which
schema-checks every entry (mandatory review status, well-formed sources,
scenario links, alternative-group coverage) and *rejects* unsupported
universal/frequency phrases ("across India", "most Indians", "very common"…)
unless the exact field is acknowledged as pending review — those print as
warnings; (3) tests asserting no acknowledgement goes stale and no entry
claims human review.

**6. How does Situation Practice work? Are the scenarios real conversations?**
Scenarios are **illustrative** — written teaching examples, labelled as such
in the data and enforced by validation. Each asks which expression fits a
described relationship/situation; feedback explains fit in register and
intent using only the linked entries' recorded when-to-use/when-to-avoid
guidance. They are not transcripts or observed speech.

**7. How does the spaced-repetition / progress system work?**
One scheduler, one recording path (`recordPracticeResult`): every answer from
Practice modes, Explorer recall challenges and the Learning Hub daily session
writes the same review record (interval, ease, attempts, last result) plus a
capped activity log. "Mastered" requires 3+ attempts, most-recent correct,
and a 7+ day interval. The Learning Hub only derives views (due list, trends
over two windows, pathways) from that recorded history — empty/legacy state
shows an explanation, never invented trends.

**8. Where is user data stored? Privacy?**
Only in the browser's `localStorage` under `lokvani_state_v1` (saved items,
notes, exploration and practice history). No accounts, no server, no sync, no
analytics. Clearing browser storage erases it. The dataset update in
Milestone 4 was additive and storage-compatible — existing saved data keeps
working.

**9. How was it tested?**
`npm run validate:data` (dataset + evidence schema), `npm test` (37 tests:
practice scheduling, storage compatibility/legacy state, scenario and
explorer engines, evidence schema, speech fallbacks), `npm run build`, and
headless-browser QA of full journeys (find → inspect → save → practise →
progress → reload) at 390×844, 768×1024 and 1440×900 with zero console
errors. **Not done:** learner usability testing and speaker validation —
protocols for both are written (`research/`) but await approval and
participants. I won't claim results I don't have.

**10. Accessibility?**
Semantic landmarks and headings, skip link, visible `:focus-visible` outlines,
`aria-current` on the active destination, labelled controls (incl. the speech
buttons explaining TTS vs. recording), AA-contrast colour tokens (accent and
sage darkened in Milestone 6 to pass on paper), ≥44px touch targets on touch
devices, responsive layouts with no horizontal overflow at tested sizes, and
`prefers-reduced-motion` respected by both GSAP animations and programmatic
scrolling. Not yet done: end-to-end journeys with a real screen reader.

**11. What are the project's limitations?**
Small dataset (38 entries, everyday urban Hinglish/Hindi contexts); no
human linguistic verification yet (all entries pending, several regional/
generational/frequency claims explicitly queued in `AUDIT.md` §4); audio
depends on a Hindi voice being installed on the user's device; progress is
per-browser only; no learner testing has been conducted.

**12. What would you do next with more time?**
Run the `research/` study: teacher approval → pilot (4 expressions × 2
speakers) → first batch of 10 → learner test (5–8 learners). Apply findings
through the register, consider the proposed `reviewStatus` extension, and
only then grow the dataset — with evidence, not invented glosses.

**13. How do I run it?**
`npm ci`, then `npm run dev` (development) or `npm run build` +
`npm run preview` (production build, as used for the demo). Requires
Node 22.12+ (or compatible 20.19+). Everything runs locally.

**14. Why only 38 expressions?**
Deliberately: each entry carries contextual, register, comparison and
evidence fields that must stay consistent, and unverified volume would
undermine the credibility that is the project's point. The structure (schema,
validator, alternatives coverage) is built so reviewed entries can be added
safely later.
