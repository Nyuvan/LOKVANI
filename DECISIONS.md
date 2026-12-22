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

## 2026-12-22 — Explicit evidence model + structured linguistic audit; claim softening only where unsupported

**Decision:** Run a field-level audit of all 38 entries + 17 scenarios (recorded in `AUDIT.md`) and fix only what the audit confirms: derive Explore's register filter from the data (the `intimate` register was unreachable), make speech voice-picking pure/testable with a one-time async voice-load retry and Stop control, soften three universal-geography claims the dataset itself does not support, and stop there. Introduce an evidence model: optional `sources[]` populated only where an entry's existing note names a work (4 entries; no invented publishers or URLs), `reviewStatus: "pending-human-review"` on all entries, validator schema checks plus rejection of universal-geography phrases, and plain-language evidence/review explanation on About. Regional/generational/frequency claims that cannot be adjudicated from the repo are flagged in `AUDIT.md` for fluent-speaker review rather than silently rewritten.

**Reason:** Credibility is this product's core claim, so provenance must be machine-checkable and overclaiming must fail validation — while a coding agent must not manufacture the very evidence the milestone exists to protect. AI agreement was explicitly not treated as verification.

**Compatibility:** No storage fields changed in this milestone and no feature was removed; `sources`/`reviewStatus` are additive dataset fields with safe defaults in rendering (sections omitted when absent).

## 2026-12-22 — Independent-review corrections: session-guarded speech, mandatory reviewStatus, acknowledged-claim validation

**Decision:** Apply the nine findings of an independent senior review without rewriting working functionality. Speech playback becomes session-guarded (`src/js/speech.js`): new requests, Stop, detail/collection re-renders and navigation invalidate the prior session and clear pending `voiceschanged` waits, so cancelled utterances never overwrite current feedback or report as failures; My Collection reuses the Explorer's shared Listen/Stop binding per card. `reviewStatus` becomes mandatory in validation. Unsupported-claim detection moves to one shared module (`scripts/claimCheck.js`) used by validator and tests, covering universal ("almost all age groups and regions"), frequency ("very common", "widely documented/noted/considered") claims across entries, scenarios (incl. distractor notes) and atlas text; claims that cannot be adjudicated from the repo are acknowledged by exact field, printed as validator warnings and queued in `AUDIT.md` §4 — neither silently rewritten nor silently passed. Source rendering gains `publisher`/https link and `slang-jugaad`/`slang-bole-to` cross-references are corrected. Evidence tests drop brittle snapshots (no fixed pending/source-count assertions) while checking acknowledgement freshness; the register-options test exercises the same derived-options helper the Explorer renders.

**Reason:** The review showed the previous guards were pattern-narrow (exact geography phrases only), optional (`reviewStatus` could be absent), and racy (stale speech callbacks, audio outliving its Stop control after re-render/navigation). Acknowledgement-by-field keeps validation green without fabricating linguistic adjudication.

**Compatibility:** No storage, route, dependency or feature changes; `lokvani_state_v1` untouched.

## 2026-12-22 — Milestone 5: human-validation framework in research/; review-status extension proposed, not implemented

**Decision:** Create `research/` (protocol, consent, speaker-review template, learner-test protocol, evidence register) as the only route by which entries may eventually leave `pending-human-review`. Reviews are recorded in the register first; the dataset schema stays binary (`pending-human-review` | `human-reviewed`) until real reviews exist and an extension (`reviewed-with-qualifications` / `needs-correction` / `insufficient-evidence`, plus register-held provenance) is explicitly approved with its migration checklist (validator enum, UI pending-note condition, tests, About wording). Teacher approval is a hard gate before recruitment; no institutional ethics approval exists or may be claimed.

**Reason:** The binary status cannot honestly express qualified/incorrect/insufficient-evidence outcomes, but extending it before any review exists would invite status inflation without evidence. Keeping provenance in the register and the dataset unchanged until Stage 2 prevents any entry from appearing validated on the strength of paperwork alone.

**Compatibility:** Documentation only — no code, data, storage or dependency changes; all 38 entries remain `pending-human-review`.
