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

`expressions.json` and `slang.json` are imported as local static data and combined by `main.js`. Explore, Collection, Practice, and About consume that shared set. `atlasThemes.json` supplies the Explore lens section. `scenarios.json` supplies Practice's Situation Practice scenarios, passed to the practice renderer alongside the expressions; `src/features/practice/scenarioEngine.js` holds the pure queue/option/feedback logic (revision-first ordering, per-distractor register/intent explanations drawn from the linked entries). Dataset validation is performed by `scripts/validate-data.js` and also checks scenario links, category/register coverage, and the illustrative label.

## Persistence

`src/js/storage.js` stores saved expressions, notes, recently explored IDs, practice scheduling, and last-view preference in `window.localStorage` under `lokvani_state_v1`. There is no server sync or user identity. Practice review records also carry `lastWasCorrect` (absent on pre-existing records, which are therefore not flagged until their next attempt); `getPracticeStats` derives contextual attempts/correct/accuracy, ever-missed IDs, and currently-needing-revision IDs from the same records, so Situation Practice reuses the existing spaced-repetition scheduling rather than a second system.

## Speech and motion

`src/js/speech.js` uses the browser SpeechSynthesis API and reports when a Hindi voice is unavailable. `src/js/animations.js` uses GSAP/ScrollTrigger, respects reduced-motion preference, and reverts the active view context during navigation.
