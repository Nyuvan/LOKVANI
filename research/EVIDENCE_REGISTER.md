# LOKVANI Evidence Register

The single living log of what evidence each entry actually has. **If a cell
says "none recorded", that is the truth today — do not fill it in from memory,
assumption, or AI output.**

## How to use this register

1. **Never edit a row without a completed source document** (a filled
   `SPEAKER_REVIEW_TEMPLATE.md`, a learner-test session note, or a real
   published reference you have actually read). Link/date every entry you add.
2. **Keep the three evidence kinds in their own columns:** published
   references | consented speaker observations | learner-usability findings.
   Illustrative dataset examples (dialogues, scenarios) are *never* evidence
   and belong in none of these columns.
3. **Speaker observations are individual judgements in context.** Write
   "P2: natural with friends, rude with elders" — never "natural in North
   India". One speaker is never a region.
4. **Disagreement stays visible.** Record both verdicts and the resolution in
   the notes column; do not average or vote.
5. **Dataset status changes follow `VALIDATION_PROTOCOL.md` §9.** Until the
   proposed schema extension is approved and implemented, every entry stays
   `pending-human-review` here and in `src/data/` — including entries reviewers
   loved. A row full of "Correct" verdicts is evidence *for* a future status
   change, not the change itself.
6. Update the register **the same day** as each session, from the original
   forms. The originals are kept in the secure location named in the consent
   forms; this register summarises them.

## Current state (verified against `src/data/` at framework creation)

- 38 entries; **all 38 `pending-human-review`**; zero speaker reviews recorded;
  zero learner tests recorded. This register is a framework, not results.
- Evidence labels: 30 `documented`, 6 `illustrative`, 2 `variable`
  (`AUDIT.md` §6). "Documented" means the dataset's own note claims
  documentation — for 34 of 38 entries no specific work is named.
- **Named published sources (4 entries only):** `accha`, `zara-batana` →
  *Teach Yourself Hindi* (Snell & Weightman); `slang-jugaad`, `slang-timepass`
  → *Oxford English Dictionary*. No publisher/URL is claimed anywhere.
- **Generic (unnamed) grammar/dictionary notes (7 entries):** `bas`,
  `aap-kahan-ja-rahe-hain`, `bilkul`, `thoda-sa`, `ho-sakta-hai`, `abhi-aaya`,
  `slang-pakka` — honest but not traceable to a specific work (`AUDIT.md` §5).
- **Claims awaiting fluent-speaker review:** everything in `AUDIT.md` §4 and
  acknowledged in `scripts/claimCheck.js` (validator warnings list them).
- Prohibited entries in this register: invented participants/interviews/
  citations, fabricated regional distributions, AI examples presented as
  observed speech, reviewer opinion rewritten as universal fact.

## Register

| Entry | Dataset evidence label | Named published source | Speaker review (IDs, date, verdicts) | Learner usability notes | Dataset status / action |
|---|---|---|---|---|---|
| `accha` | documented | Teach Yourself Hindi | none recorded | none recorded | pending-human-review |
| `theek-hai` | documented | — | none recorded | none recorded | pending-human-review |
| `bas` | documented | — | none recorded | none recorded | pending-human-review |
| `chalta-hai` | documented | — | none recorded | none recorded | pending-human-review |
| `dekh-lenge` | illustrative | — | none recorded | none recorded | pending-human-review |
| `koi-baat-nahi` | documented | — | none recorded | none recorded | pending-human-review |
| `zara-batana` | documented | Teach Yourself Hindi | none recorded | none recorded | pending-human-review |
| `aap-kahan-ja-rahe-hain` | documented | — | none recorded | none recorded | pending-human-review |
| `khana-kha-liya` | documented | — | none recorded | none recorded | pending-human-review |
| `are-yaar` | documented | — | none recorded | none recorded | pending-human-review |
| `dekhte-hain` | documented | — | none recorded | none recorded | pending-human-review |
| `matlab` | documented | — | none recorded | none recorded | pending-human-review |
| `ek-minute-ruko` | documented | — | none recorded | none recorded | pending-human-review |
| `bilkul` | documented | — | none recorded | none recorded | pending-human-review |
| `manage-ho-jayega` | documented | — | none recorded | none recorded | pending-human-review |
| `apna-hi-ghar-samjho` | documented | — | none recorded | none recorded | pending-human-review |
| `mera-matlab-woh-nahi-tha` | documented | — | none recorded | none recorded | pending-human-review |
| `kya-haal-hai` | documented | — | none recorded | none recorded | pending-human-review |
| `pareshan-mat-ho` | documented | — | none recorded | none recorded | pending-human-review |
| `thoda-sa` | documented | — | none recorded | none recorded | pending-human-review |
| `kaam-chal-jayega` | illustrative | — | none recorded | none recorded | pending-human-review |
| `shukriya-dhanyavaad` | documented | — | none recorded | none recorded | pending-human-review |
| `ho-sakta-hai` | documented | — | none recorded | none recorded | pending-human-review |
| `abhi-aaya` | documented | — | none recorded | none recorded | pending-human-review |
| `suniyega` | documented | — | none recorded | none recorded | pending-human-review |
| `slang-jugaad` | documented | Oxford English Dictionary | none recorded | none recorded | pending-human-review |
| `slang-mast` | documented | — | none recorded | none recorded | pending-human-review |
| `slang-chill-kar` | illustrative | — | none recorded | none recorded | pending-human-review |
| `slang-scene-kya-hai` | illustrative | — | none recorded | none recorded | pending-human-review |
| `slang-footage-khana` | variable | — | none recorded | none recorded | pending-human-review |
| `slang-pakka` | documented | — | none recorded | none recorded | pending-human-review |
| `slang-riyal` | variable | — | none recorded | none recorded | pending-human-review |
| `slang-bhaisahab` | documented | — | none recorded | none recorded | pending-human-review |
| `slang-timepass` | documented | Oxford English Dictionary | none recorded | none recorded | pending-human-review |
| `slang-sorted-hai` | illustrative | — | none recorded | none recorded | pending-human-review |
| `slang-flex-karna` | illustrative | — | none recorded | none recorded | pending-human-review |
| `slang-bole-to` | documented | — | none recorded | none recorded | pending-human-review |
| `slang-abe` | documented | — | none recorded | none recorded | pending-human-review |

## Session log (add one row per session, same day)

| Date | Participant code(s) | Type (speaker review / learner test / pilot) | Expressions covered | Forms filed at (secure location) |
|---|---|---|---|---|
| — | — | *no sessions held yet* | — | — |

## Decision log (how findings entered the website)

| Date | Entry | Finding (with register refs) | Dataset change made | Approved by |
|---|---|---|---|---|
| — | — | *none yet — dataset unchanged by validation* | — | — |
