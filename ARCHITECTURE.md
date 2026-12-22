# Architecture

## Runtime

A single-page Vite application. `index.html` provides the persistent header, navigation, main mount point, and footer. `src/js/main.js` resolves the current hash, routes to a feature renderer, updates navigation state, and initializes view-scoped GSAP animation.

## Structure

```text
src/
├── components/          # Shared navigation and expression/detail rendering
├── data/                # Local expression, slang, and atlas JSON
├── features/
│   ├── about/           # Methodology and evidence transparency
│   ├── collection/      # Saved expressions, notes, recent history
│   ├── explore/         # Unified expression discovery and atlas lenses
│   ├── learn/           # Learning Hub: overview, adaptive review, daily session, pathways
│   └── practice/        # Recall, situation practice, MCQ, and review
├── js/                  # App entry, local storage, speech, animation services
└── styles/              # Global design system and responsive styles
scripts/                 # Data validation
 tests/                  # Node built-in tests
```

## Navigation

Five routes are supported: `#explore`, `#collection`, `#practice`, `#learn`, and `#about`. Legacy `#slang` and `#atlas` hashes redirect to Explore; legacy `#phrasebook` redirects to Collection. Slang/Hinglish entries are part of the same Explore dataset as other expressions. Atlas themes are rendered as a supporting section within Explore. The Learning Hub (`#learn`) reads the same practice/explored/saved state as the other features and launches into them via the existing one-shot focus preferences (Practice focus, and an analogous Explore focus consumed on Explore's first render), rather than duplicating their exercises as separate systems — its daily session is the one exception: a short in-page runner over the existing recall/scenario engines that records every answer through `recordPracticeResult`.

## Data flow

`expressions.json` and `slang.json` are imported as local static data and combined by `main.js`. Explore, Collection, Practice, and About consume that shared set. `atlasThemes.json` supplies the Explore lens section. `scenarios.json` supplies Practice's Situation Practice scenarios and the Explorer's scenario-backed recall challenges, passed to both renderers alongside the expressions; `src/features/practice/scenarioEngine.js` holds the pure queue/option/feedback logic (revision-first ordering, per-distractor register/intent explanations drawn from the linked entries). `alternatives.json` groups expressions by communicative job for the Explorer's "same job, different fit" section; `src/features/explore/explorerEngine.js` holds the pure helpers behind the detail panel (alternatives, field-derived misunderstandings, recall challenge building/evaluation) — every string it produces is assembled from fields already on the entries, so the panel shows only supported information. Dataset validation is performed by `scripts/validate-data.js` and also checks scenario links, category/register coverage, the illustrative label, and alternative-group coverage of every entry.

## Persistence

`src/js/storage.js` stores saved expressions, notes, recently explored IDs, practice scheduling, and last-view preference in `window.localStorage` under `lokvani_state_v1`. There is no server sync or user identity. Practice review records also carry `lastWasCorrect` (absent on pre-existing records, which are therefore not flagged until their next attempt); `getPracticeStats` derives contextual attempts/correct/accuracy, ever-missed IDs, and currently-needing-revision IDs from the same records, so Situation Practice reuses the existing spaced-repetition scheduling rather than a second system. Preferences also carry one-shot launch targets (`practiceFocusExpressionId` / `practiceFocusScenarioId` / `exploreFocusId`, defaulting to null on older state): Explore's detail panel and the Learning Hub set them, the target view consumes and clears them on first render so "Practice this expression", pathway chips and due-list rows open on the exact expression or scenario without extra routes. Practice records additionally append to a capped practice `activity` log (timestamp, expression id, correct) inside `recordPracticeResult` — the single recording path — and an uncapped `exploredIds` set complements the capped recent-history list; both default safely on legacy state (activity starts empty, explored seeds from history), so trends and consistency are only ever computed from recorded activity, never back-filled.

## Speech and motion

`src/js/speech.js` uses the browser SpeechSynthesis API: `pickHindiVoice` (pure, unit-tested) prefers an exact `hi-IN` voice then any `hi-*` voice, `speakHindi` waits once for `voiceschanged` when the voice list is still empty before falling back to transliteration guidance, and `stopSpeech` cancels playback. Playback is session-guarded: a new request, Stop, an Explorer/Collection re-render, or navigation invalidates the previous session and clears any pending voice-load wait, so cancelled utterances cannot overwrite current feedback or be reported as failures. Explorer and My Collection share one Listen/Stop binding (`bindSpeechButton` in `expressionCard.js`, per-card in Collection), labelled honestly as device text-to-speech, not a recording. `src/js/animations.js` uses GSAP/ScrollTrigger, respects reduced-motion preference, and reverts the active view context during navigation.

## Evidence model

Entries carry `evidenceStatus` (`documented` / `illustrative` / `variable`), a free-text `evidenceNote`, optional `sources[]` (`title` required; `author`/`publisher`/`url`/`note` optional, URL https-only when present) populated only where the entry's own note names a work (currently 4 entries; no empty source sections are rendered), and mandatory `reviewStatus` (`pending-human-review` on all current entries — no entry claims independent fluent-speaker verification; the validator requires a valid value on every entry). `scripts/validate-data.js` enforces this schema and detects unsupported universal/frequency claims via `scripts/claimCheck.js` (shared with the tests) across entry fields, scenario text/distractor notes and atlas themes; matches acknowledged there as pending human review print as warnings, unacknowledged matches fail. Sources render `author`/`publisher`/https link when present and never an empty section. `AUDIT.md` records the full linguistic audit: what was verified as consistent, what was clarified or softened, and the regional/generational/frequency claims still queued for human review.
