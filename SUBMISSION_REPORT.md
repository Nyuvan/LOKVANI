# LOKVANI — Project Submission Report

*A browser-based Hindi–English contextual language-learning atlas.*

---

## 1. Problem statement

Learners of Hindi/Hinglish typically meet expressions in word lists and
dictionaries, which give a word-for-word translation but not the information
that decides whether an expression is actually usable: *who* you say it to,
*how warm, blunt, formal or playful* it sounds, and *in what situation* it
fits. The same form can acknowledge, doubt, or gently refuse depending on tone
and relationship (for example अच्छा *acchā*: "good" literally, but in
conversation "okay / I see / wait, really?"). Generic translation tools do not
teach these contextual judgements, and casual word lists rarely distinguish
register, politeness, or code-switching (Hindi–English mixing).

LOKVANI was built to close that gap for everyday Hindi–Hinglish: a small,
honest, locally-runnable atlas that explains meaning *in context* — and is
explicit about what is documented, what is illustrative, and what has not yet
been checked by human reviewers.

## 2. Project objectives

1. Present everyday Hindi and Hinglish expressions together (not as separate
   "formal Hindi" and "slang" silos), organised by situation, category and
   register.
2. For every expression, explain: literal words vs. meaning in conversation,
   tone and register, when to use / when not to use it, common
   misunderstandings, same-job alternatives and how their fit differs,
   register variants of the same form, and code-switching behaviour.
3. Let learners practise contextual choice — not just recall — through
   situation-based questions whose feedback is derived from the dataset's own
   guidance, plus a spaced-review system already used consistently across
   views.
4. Give learners a personal collection (save + notes) and an honest progress
   overview that never fabricates history.
5. Model evidence honestly: every entry states its evidence status and
   carries `reviewStatus: "pending-human-review"`; no citation, region, or
   speaker claim is invented, and dataset validation rejects unsupported
   universal/frequency claims.

## 3. How LOKVANI works

The app is a single-page application with five destinations (Explore, My
Collection, Practice, Learning Hub, About & Sources). All content is a local
JSON dataset loaded at build time — there is no server, account, AI service,
or paid API. A learner searches/filters 38 entries (25 expressions + 13 slang,
plus 5 atlas themes), opens the Contextual Expression Explorer for an entry,
optionally listens via the browser's own Hindi text-to-speech voice, saves
entries with personal notes, and practises through recall challenges,
Situation Practice scenarios, multiple-choice and reveal modes. Every answer
feeds one spaced-review scheduler; the Learning Hub derives due lists,
pathways and progress views from that same recorded history. Saved items,
notes and progress persist in the browser's `localStorage`
(`lokvani_state_v1`) and survive reload. Scenario feedback, alternatives and
misunderstanding notes are assembled from fields already recorded on the
entries, so the explanations never introduce new linguistic claims.

## 4. Technical architecture

(See `ARCHITECTURE.md` for detail.)

- **Stack:** Vite + vanilla JavaScript (ES modules) + CSS + JSON. One runtime
  dependency (GSAP, for view-scoped animation). No framework, no backend.
- **Entry/routing:** `index.html` shell + `src/js/main.js` hash router
  (`#explore`, `#collection`, `#practice`, `#learn`, `#about`; legacy hashes
  redirect).
- **Features:** `src/features/` holds one module group per destination
  (explore, collection, practice, learn, about); shared UI in
  `src/components/`; browser services (storage, speech, animation) in
  `src/js/`.
- **Data:** `src/data/` — `expressions.json` (25), `slang.json` (13),
  `scenarios.json` (17 illustrative scenarios), `alternatives.json` (11
  same-job groups covering every entry), `atlasThemes.json` (5 themes).
- **Persistence:** a single localStorage record (`lokvani_state_v1`) written
  only through `storage.js`; the single recording path `recordPracticeResult`
  feeds Practice, Explorer recall and Learning Hub alike — there is no second
  progress system.
- **Speech:** browser SpeechSynthesis with a pure, unit-tested Hindi voice
  picker, a one-time wait for asynchronously loading voices, session-guarded
  playback with a Stop control, and transliteration fallback. It is device
  text-to-speech, never presented as a recording.
- **Quality gates:** `scripts/validate-data.js` (+ shared patterns in
  `scripts/claimCheck.js`) schema-checks every entry — including mandatory
  `reviewStatus` and well-formed optional `sources[]` — and rejects
  unsupported universal/frequency claims unless explicitly acknowledged for
  human review. Node's built-in test runner covers the engines, storage,
  evidence schema and speech fallbacks (37 tests).

## 5. Main features

| Destination | Features |
|---|---|
| **Explore** | Search (Hindi/transliteration/English/intent) + situation & register filters (registers derived from data, including `intimate`); contextual inspector per entry: literal vs. conversational meaning, tone/register, when/when-not-to-use, field-derived misunderstandings, same-job alternatives with fit differences, same-form register comparisons, code-switching note, source & evidence note; Listen (browser TTS), Save, one recall challenge per expression; atlas lens themes. |
| **My Collection** | Saved entries with personal notes (auto-saved locally), per-card Listen/Stop, recently-explored history with clear-history. |
| **Practice** | Four modes — Reveal & Schedule, Situation Practice (17 scenarios; register+intent feedback per option; misses return for revision), Multiple Choice, Review Saved — all feeding the same spaced-review scheduler; session counters. |
| **Learning Hub** | Honest overview stats with stated definitions (mastery = 3+ attempts, most-recent correct, 7+ day interval); due prioritisation (overdue → repeatedly missed → last-wrong → stale); ≤3 recall + ≤2 situation daily session recorded through the same path; capped activity log powering two-window trends (both weeks required — nothing fabricated for new/legacy learners); data-derived pathways. |
| **About & Sources** | Methodology, evidence labels, review-status explanation, dataset limitations. |

## 6. Learning methodology

- **Context before translation:** each entry leads with meaning-in-conversation,
  then tone/register and use/avoid guidance — the judgement learners actually
  need.
- **Contrastive learning:** same-job alternatives and same-form register
  variants teach *fit*, not isolated words; Situation Practice scenarios ask
  "which expression fits this relationship and intent?" with per-distractor
  explanations built only from recorded entry guidance.
- **Active recall + spaced review:** Explorer recall challenges (scenario-
  backed where a scenario exists, otherwise matched against verbatim dataset
  descriptions) and all Practice modes record through one scheduler
  (`recordPracticeResult`), so revision, due lists and Learning Hub views can
  never disagree.
- **Honest progress:** counters and trends are computed only from recorded
  activity; empty/legacy state explains itself instead of showing invented
  history.
- **Accessibility & motion:** semantic landmarks, skip link, visible focus,
  `aria-current` navigation, labelled controls, AA-contrast tokens, ≥44px
  touch targets on coarse pointers, and `prefers-reduced-motion` respected in
  both GSAP animations and programmatic scrolling.

## 7. Evidence and research limitations (stated plainly)

- **No entry has been human-reviewed.** All 38 entries are
  `pending-human-review`. The website says so on every detail panel and on the
  About page.
- Evidence labels: 30 `documented`, 6 `illustrative`, 2 `variable`
  (scenarios uniformly `illustrative`). Only **4 entries name a published
  source** (*Teach Yourself Hindi* for `accha`/`zara-batana`; *Oxford English
  Dictionary* for `slang-jugaad`/`slang-timepass`) — no invented publishers or
  URLs. Seven further notes cite "standard grammars/dictionaries" generically
  without naming a work.
- `AUDIT.md` §4 lists claims (regional, generational, frequency) that cannot
  be adjudicated from the repository; they are acknowledged in
  `scripts/claimCheck.js`, printed as validator warnings, and queued for
  fluent-speaker review — neither silently rewritten nor silently passed.
- **No participants have been recruited and no learner testing has been
  conducted.** A complete, beginner-ready validation framework exists in
  `research/` (protocol, consent, templates, register — currently recording
  zero reviews), gated on teacher approval. Usability checks to date are
  developer QA (headless-browser journeys at three viewport sizes), not user
  research.
- The Listen feature depends on a Hindi voice installed on the user's device
  and is a pronunciation aid, not native-speaker audio.
- The dataset is deliberately small (38 entries) and covers everyday
  urban Hinglish/Hindi contexts; it does not represent all regions, dialects,
  or rural varieties.

## 8. Future improvements

1. **Run the `research/` validation study** (teacher approval → pilot →
   10-expression batch → learner test), then apply the proposed
   `reviewStatus` extension only with recorded evidence behind it.
2. Resolve `AUDIT.md` §4 claims with reviewers or published sources; scope or
   remove anything that remains unsupported.
3. Grow the dataset only where evidence exists (e.g. the 12 slang entries
   lacking literal glosses need reviewer-supplied glosses, not invented ones).
4. Optional consented native-speaker audio, only with explicit permission per
   the consent form — never scraped or synthesised-and-labelled-as-real.
5. Continue accessibility passes (screen-reader journey testing with real
   assistive tech) as time allows.

## 9. Running it

```bash
npm ci            # install locked dependencies
npm run dev       # development server
npm run validate:data   # dataset + evidence-schema validation
npm test          # 37 automated tests
npm run build     # production build
npm run preview   # serve the production build (e.g. for demonstration)
```

Node 22.12+ (or compatible Node 20.19+) and npm are required. Everything runs
locally; learner data never leaves the browser.
