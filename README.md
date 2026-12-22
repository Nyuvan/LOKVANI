# LOKVANI

LOKVANI is a browser-based Hindi–English contextual language-learning resource. It focuses on what expressions communicate in real situations: tone, relationship, register, and conversational intent. The project uses a local dataset and does not require an AI API or backend.

## Core areas

- **Explore:** Search and filter Hindi and Hinglish expressions and open the Contextual Expression Explorer for any entry: what it actually means beyond word-for-word translation, tone & register, when to use / when not to use it, common misunderstandings drawn from the entry itself, alternative expressions for the same job (`src/data/alternatives.json`) with how their fit differs, register variants of the same form, and one recall challenge per expression. The recall challenge is scenario-backed where a Situation Practice scenario exists for that expression, otherwise it matches the entry against dataset descriptions of other expressions. From the detail panel you can listen (when a Hindi voice is available), save to My Collection, and launch Practice for that exact expression. See the evidence note on every entry for what is documented versus illustrative.
- **My Collection:** Save expressions, add personal notes, and revisit recently explored entries.
- **Practice:** Use active recall, situation practice, multiple-choice checks, and saved-item review. Situation Practice presents an illustrative, realistic scenario (friends & casual, family, classroom & college, workplace, respectful conversations) and asks which expression fits best; feedback explains why the best fit works and why the alternatives do not, in terms of register (formal / informal / casual / respectful) and intent. Missed expressions return for revision in the same session and stay due in spaced review. Progress is stored locally in the browser.
- **Learning Hub:** Your learning overview in one place — expressions explored/saved, review attempts and recall accuracy, what's due for revision next (prioritised by overdue time, repeated misses and recency), a short "Start today's session" built from due expressions plus Situation Practice, progress over the last two weeks from the recorded activity log, your most difficult expressions, and small pathways (everyday, academic, workplace, respectful, code-switching) built from expressions and scenarios already in the dataset. Attempted / remembered / mastered are labelled honestly (mastery requires 3+ attempts, a correct most-recent answer, and a 7+ day review interval) and empty or legacy history shows an explanation instead of invented trends.
- **About & Sources:** Read the methodology, evidence labels, and dataset limitations.

## Submission documents

For evaluation and demonstration: `SUBMISSION_REPORT.md` (project report: problem, architecture, learning methodology, evidence limitations), `DEMO_SCRIPT.md` (~5-minute live demonstration script with timings and recovery notes), `TEACHER_QA.md` (likely evaluation questions with accurate answers), and `PRESENTATION_OUTLINE.md` (9-slide outline). Read the limitations sections before presenting — in particular, all 38 entries remain `pending-human-review` and no speaker validation or learner testing has been conducted yet (framework in `research/`).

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

Expression content lives in `src/data/`. Situation scenarios live in `src/data/scenarios.json` and are labelled **illustrative**: each is built only from the linked entries' existing register guidance (`whenToUse` / `whenToAvoid` / comparisons) and makes no new regional or research claim; dataset validation enforces that every scenario links to real entries and carries a per-distractor explanation. Evidence is modelled explicitly: every entry carries a `reviewStatus` (currently `pending-human-review` for all entries — none claim independent fluent-speaker verification), entries whose notes name a published work list it under `sources` (no invented citations, publishers, or URLs), and dataset validation rejects unsupported universal/frequency claims across entries, scenarios and atlas text (claims queued for fluent-speaker review are acknowledged in `scripts/claimCheck.js`, printed as validation warnings, and listed in `AUDIT.md` §4; `reviewStatus` is mandatory on every entry). See `AUDIT.md` for the structured linguistic audit, including claims still queued for human review. A human-validation framework for checking the entries with real speakers and learners lives in `research/` (`VALIDATION_PROTOCOL.md`, `PARTICIPANT_CONSENT.md`, `SPEAKER_REVIEW_TEMPLATE.md`, `LEARNER_TEST_PROTOCOL.md`, `EVIDENCE_REGISTER.md`) — **no validation has been conducted yet**: all 38 entries remain `pending-human-review` and the register records zero reviews. Teacher approval is required before any participant recruitment. Saved entries, notes, history, and practice progress are stored in the browser's local storage under `lokvani_state_v1`; they are not synced to an account or server. The Listen button uses the browser's built-in Hindi text-to-speech voice when one is installed (with a brief wait for late-loading voices, a Stop control, and transliteration fallback) — it is a pronunciation aid, not a native-speaker recording, and depends entirely on voices available on the user's device.
