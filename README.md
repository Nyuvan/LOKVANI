# LOKVANI

LOKVANI is a browser-based Hindi–English contextual language-learning resource. It focuses on what expressions communicate in real situations: tone, relationship, register, and conversational intent. The project uses a local dataset and does not require an AI API or backend.

## Core areas

- **Explore:** Search and filter Hindi and Hinglish expressions, inspect context and register comparisons, listen when a Hindi browser voice is available, and browse short linguistic lenses.
- **My Collection:** Save expressions, add personal notes, and revisit recently explored entries.
- **Practice:** Use active recall, situation practice, multiple-choice checks, and saved-item review. Situation Practice presents an illustrative, realistic scenario (friends & casual, family, classroom & college, workplace, respectful conversations) and asks which expression fits best; feedback explains why the best fit works and why the alternatives do not, in terms of register (formal / informal / casual / respectful) and intent. Missed expressions return for revision in the same session and stay due in spaced review. Progress is stored locally in the browser.
- **About & Sources:** Read the methodology, evidence labels, and dataset limitations.

## Development

Requirements: Node.js 22.12+ (or a compatible Node 20.19+ release) and npm.

```bash
npm ci
npm run dev
```

## Validation

```bash
npm run validate:data
npm test
npm run build
```

`validate:data` checks required expression fields, evidence labels, and unique IDs. Tests use Node's built-in test runner. Build requires the Vite dependency from `package-lock.json`.

## Data and privacy

Expression content lives in `src/data/`. Situation scenarios live in `src/data/scenarios.json` and are labelled **illustrative**: each is built only from the linked entries' existing register guidance (`whenToUse` / `whenToAvoid` / comparisons) and makes no new regional or research claim; dataset validation enforces that every scenario links to real entries and carries a per-distractor explanation. Saved entries, notes, history, and practice progress are stored in the browser's local storage under `lokvani_state_v1`; they are not synced to an account or server. Browser speech output depends on the Hindi voices installed by the user's operating system/browser.
