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
│   └── practice/        # Recall, situation practice, MCQ, and review
├── js/                  # App entry, local storage, speech, animation services
└── styles/              # Global design system and responsive styles
scripts/                 # Data validation
 tests/                  # Node built-in tests
```

## Navigation

Four routes are supported: `#explore`, `#collection`, `#practice`, and `#about`. Legacy `#slang` and `#atlas` hashes redirect to Explore; legacy `#phrasebook` redirects to Collection. Slang/Hinglish entries are part of the same Explore dataset as other expressions. Atlas themes are rendered as a supporting section within Explore.

## Data flow

`expressions.json` and `slang.json` are imported as local static data and combined by `main.js`. Explore, Collection, Practice, and About consume that shared set. `atlasThemes.json` supplies the Explore lens section. `scenarios.json` supplies Practice's Situation Practice scenarios and the Explorer's scenario-backed recall challenges, passed to both renderers alongside the expressions; `src/features/practice/scenarioEngine.js` holds the pure queue/option/feedback logic (revision-first ordering, per-distractor register/intent explanations drawn from the linked entries). `alternatives.json` groups expressions by communicative job for the Explorer's "same job, different fit" section; `src/features/explore/explorerEngine.js` holds the pure helpers behind the detail panel (alternatives, field-derived misunderstandings, recall challenge building/evaluation) — every string it produces is assembled from fields already on the entries, so the panel shows only supported information. Dataset validation is performed by `scripts/validate-data.js` and also checks scenario links, category/register coverage, the illustrative label, and alternative-group coverage of every entry.

## Persistence

`src/js/storage.js` stores saved expressions, notes, recently explored IDs, practice scheduling, and last-view preference in `window.localStorage` under `lokvani_state_v1`. There is no server sync or user identity. Practice review records also carry `lastWasCorrect` (absent on pre-existing records, which are therefore not flagged until their next attempt); `getPracticeStats` derives contextual attempts/correct/accuracy, ever-missed IDs, and currently-needing-revision IDs from the same records, so Situation Practice reuses the existing spaced-repetition scheduling rather than a second system. Preferences also carry a one-shot practice launch target (`practiceFocusExpressionId` / `practiceFocusScenarioId`, defaulting to null on older state): Explore's detail panel sets it, the practice view consumes and clears it on first render so "Practice this expression" opens on that expression (or its scenario in Situation Practice) without a new route or navigation destination.

## Speech and motion

`src/js/speech.js` uses the browser SpeechSynthesis API and reports when a Hindi voice is unavailable. `src/js/animations.js` uses GSAP/ScrollTrigger, respects reduced-motion preference, and reverts the active view context during navigation.
