# Architecture Decisions

## 2026-12-22 — Consolidate primary navigation

**Decision:** Replace six top-level destinations with Explore, My Collection, Practice, and About & Sources.

**Reason:** Slang/Hinglish is a content type within expression discovery, not a separate primary task. Atlas themes are explanatory lenses that support Explore rather than a separate destination. Saved material remains a distinct personal workflow.

**Compatibility:** Existing `#slang` and `#atlas` links resolve to Explore; `#phrasebook` resolves to Collection.

## 2026-12-22 — Keep the current stack and local-first model

**Decision:** Retain Vite, vanilla JavaScript modules, CSS, local JSON, GSAP, and browser local storage.

**Reason:** The current product does not require a framework migration, backend, account system, or paid AI API. A migration would add operational complexity without addressing a demonstrated need.

## 2026-12-22 — Queue missed practice items for retry

**Decision:** A missed or “Again” item is appended to the current practice session queue rather than immediately changing the next deck index.

**Reason:** The previous index-based flow could recompute the due deck after recording an immediate review and skip or repeat items unpredictably. A session queue keeps remaining items ahead of retries.

## 2026-12-22 — Validate local content and storage behaviour

**Decision:** Add a lightweight dataset validator and Node built-in tests for review scheduling/reset behaviour.

**Reason:** The project has structured JSON and important local learning state but previously had no automated test or content-validation command.

## 2026-12-22 — Situation Practice uses curated, illustrative scenarios over the existing entries

**Decision:** Replace the random-distractor "Match to Situation" mode with Situation Practice: 17 hand-written scenarios in `src/data/scenarios.json` covering friends & casual, family, classroom & college, workplace, and respectful conversations. Each scenario names one correct expression and three curated distractors, with a per-distractor explanation of why it does not fit. Feedback combines that explanation with the correct entry's own `whenToUse`/`whenToAvoid` and a register/intent contrast, instead of a bare Correct/Incorrect.

**Reason:** Random distractors cannot teach register choice, and the dataset's register guidance already lives on the entries. Scenarios therefore reuse only that guidance, are labelled `illustrative`, and are validated to link to real entries — no new regional or research claims are invented. Where no scenario exists for an expression, the mode says so explicitly rather than fabricating one.

**Compatibility:** Missed situation answers are recorded through the existing `recordPracticeResult` (with a `contextual` flag for counters) and re-queued in-session, exactly like other modes; no second scheduling system was introduced. The `lokvani_state_v1` key is unchanged; new practice fields default to zero on read.

## 2026-12-22 — Expression detail becomes the Contextual Expression Explorer, built only from dataset fields

**Decision:** Restructure the existing Explore detail panel (no new destination) into ordered sections — actual meaning, tone & register, when to use / when not to use, common misunderstandings, same-job alternatives, same-form register variants, recall challenge — and add per-expression practice launching. Alternatives come from curated groups in `alternatives.json` (expressions sharing a communicative job); misunderstandings, difference notes and the fallback recall challenge are assembled in `explorerEngine.js` strictly from fields already on the linked entries. The recall challenge reuses the expression's Situation Practice scenario when one exists (17 expressions), otherwise options are other entries' verbatim `whenToUse` descriptions. Answers record through the existing spaced review; only scenario-kind answers increment contextual counters.

**Reason:** The dataset already carries the teaching content (meaning, tone, register, use/avoid guidance, comparisons, limitations), so the honest way to deepen the detail view is to surface and connect it rather than author new linguistic claims. A one-shot, self-clearing preference carries the practice launch target, keeping the four-route navigation and storage key unchanged.

**Compatibility:** Older saved state without the new preference fields reads as null; the launch target is cleared on first practice render so revisiting Practice behaves normally.

## 2026-12-22 — Add a Learning Hub as a fifth destination, reusing the existing scheduler and recorders

**Decision:** Add `#learn` (Learning Hub) alongside Explore, My Collection, Practice, and About & Sources. It derives overview stats, due prioritisation, progress-over-time, hardest/easiest lists and pathways purely from existing review records, counters, history/saved state and a new capped `activity` log appended inside `recordPracticeResult`. The daily session is a short in-page runner over the existing recall-challenge and scenario engines (max 3 recall + 2 situation questions, due-first, falling back to new expressions), recording every answer through the same `recordPracticeResult` — no second scheduler, counters, or progress store. Pathways are computed from data already present (scenario categories, recorded register), not authored course content.

**Reason:** Learners needed one place to see what is due, what is hard, and what to do next, without forking the learning system. Mastery is deliberately conservative (3+ attempts, most recent correct, 7+ day interval) and trends require activity in both compared weeks, so the Hub never fabricates history for new or legacy learners.

**Compatibility:** `lokvani_state_v1` unchanged as the storage key; `activity` defaults to empty and `exploredIds` seeds from the capped history on legacy state; resetting practice history also clears the activity log. AGENTS.md's destination list was updated from four to five to match this approved milestone.
