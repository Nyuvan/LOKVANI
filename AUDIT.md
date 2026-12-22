# Linguistic Data Audit — 2026-12-22 (Milestone 4, Phase 1)

Scope: all 38 entries (`expressions.json` 25 + `slang.json` 13), 17 scenarios, 11 alternative groups. Method: field-level inspection of the actual JSON plus scripted checks (Devanagari presence, register vocabulary, claim-phrase scan, duplicate glosses, scenario register overlap). This audit records judgement calls; nothing here is "independently verified" by virtue of being listed.

Every entry now carries `reviewStatus: "pending-human-review"`. That is the honest current state: **no entry has been independently reviewed by a fluent-speaker panel for this milestone**, and AI agreement was not treated as verification.

## 1. Material that appears correct and was left unchanged

- All 38 entries contain Devanagari in the `hindi` field; no entry's headword is Latin-only.
- No two entries share an identical `idiomaticEnglish` gloss (MCQ distractor de-duplication remains sound).
- Register labels are applied consistently enough to drive filters and feedback; the five values in use are `casual`, `polite`, `formal`, `code-switched`, `intimate`.
- The `comparisons` arrays (expressions only) consistently show the same form across registers with form/context pairs that match each entry's `whenToUse`/`whenToAvoid`.
- Scenario distractors that share the correct answer's register (8 cases) are all *intent* mismatches, and each carries a written explanation of the intent gap — register sameness alone does not make them ambiguous.
- Evidence labels match the dataset's own conventions: 30 `documented`, 6 `illustrative`, 2 `variable`; scenarios are uniformly `illustrative` (validator-enforced).
- `whenToUse`/`whenToAvoid` pairs are internally consistent with `tone` and `comparisons` in the entries sampled in full.

## 2. Material needing clarification (fixed in this milestone)

- **Register filter omitted `intimate`** — Explore's register chips were hard-coded (`casual, polite, formal, code-switched`), so `slang-abe` (the only `intimate` entry) could not be reached by register filtering. Fixed: chips are now derived from the data.
- **Browser voices race** — `speakHindi` read the voice list synchronously; browsers commonly populate it asynchronously on first use, producing false "no Hindi voice" fallbacks. Fixed: `pickHindiVoice` is now a pure, tested helper and `speakHindi` waits once (≤900 ms) for `voiceschanged` when the list is empty before falling back. A Stop control and honest "device text-to-speech, not a recording" labelling were added.
- **Speech session/lifecycle defects (independent review, fixed)** — playback is now session-guarded in `src/js/speech.js`: starting B, stopping, re-rendering the Explorer detail panel, re-rendering My Collection, or navigating views invalidates the previous session and clears any pending `voiceschanged` wait, so a cancelled utterance's late `onerror`/`onend` cannot overwrite the current request or be reported as a playback failure, and audio never outlives its Stop control. My Collection now uses the same shared Listen/Stop binding per saved card (own feedback line each) instead of one shared line, with the device-TTS disclosure on the page.
- **Register vocabulary mismatch between datasets** — entries record `polite`, scenarios ask for e.g. `informal`/`respectful`. Feedback wording (Milestone 3 review fix) already keeps these apart ("calls for …" vs "recorded as …"); the audit confirms no code path equates them.
- **Empty-source risk** — entries whose notes name no specific work now simply have no `sources` array; the UI shows sources only when present (4 entries), never an empty section. No URLs were added: none could be verified from within this repo, so none are claimed.

## 3. Unsupported claims (softened in this milestone; validator now rejects the pattern)

Universal/frequency claim phrasing is detected by shared patterns in `scripts/claimCheck.js` (used by both `scripts/validate-data.js` and the test suite) across entry language fields, scenario situations/distractor notes, and atlas text. An unacknowledged match fails validation. Claims the dataset cannot adjudicate are *acknowledged* in `claimCheck.js` and printed as validator warnings — they are queued in §4 below, not silently passed and not silently rewritten. Three live instances were softened in the original pass:

- `slang-bole-to` — "widely recognized across India thanks to films" → Mumbai-colloquial flavour stated without a nationwide reach claim.
- `slang-jugaad` limitations — "Widely understood across North India…" → regional spread explicitly marked unverified (the entry's own note only supports the Oxford/Indian-English documentation).
- `manage-ho-jayega` — "Very natural in urban India…" → "in everyday Hinglish…" (usage claim kept, geography claim removed).

## 4. Material needing fluent-speaker review (flagged, not rewritten)

These remain <em>as written</em> — changing them without a reviewer would substitute one unverified claim for another. All are queued behind `reviewStatus: "pending-human-review"` and acknowledged by exact `owner.field` key in `scripts/claimCheck.js` (the validator prints them as warnings; any *new* match fails validation until it is added here deliberately):

- **Regional associations stated as fact:** `slang-abe` ("North Indian colloquial", "especially among close male friends"), `slang-bole-to` ("Bambaiya Hindi (Mumbai colloquial Hindi)") — the latter is also in the entry's evidence note as "widely documented", which no named source in the repo substantiates.
- **Universal demographic/geography claims:** `slang-pakka.limitations` ("Understood across almost all age groups and regions in Hindi."), `koi-baat-nahi.whenToUse` ("Safe in almost any situation…").
- **Frequency/widespreadness adverbs:** "very common" (`slang-mast`, `slang-sorted-hai`, `slang-abe`), "extremely widespread" (`slang-timepass`), "much more common among young speakers" (`slang-chill-kar`), "widely observed" (`slang-scene-kya-hai` — though its note honestly adds "no formal corpus frequency data claimed"), "common in informal urban speech" (`koi-baat-nahi.evidenceNote`), "common in urban speech" (`mera-matlab-woh-nahi-tha.evidenceNote`), "common in urban college/youth slang" (`slang-footage-khana.limitations`), "another very common Hinglish pairing" (`manage-ho-jayega.comparisons[2].context` — in a comparison-box context string, found when the scan was extended to comparisons/situations/source notes after the acceptance audit).
- **"Widely documented/noted/considered/used" without a named work:** `are-yaar.evidenceNote` ("Widely documented in studies … (e.g., Kachru)" — no specific work named), `theek-hai.evidenceNote` ("widely noted"), `khana-kha-liya.evidenceNote` ("widely noted across South Asian languages"), `slang-bole-to.evidenceNote`, `slang-abe.whenToAvoid` and the `classroom-professor-attention` scenario's `slang-abe` distractor note ("widely considered rude"), `mera-matlab-woh-nahi-tha.codeSwitchNote` ("widely used").
- **Comparative/commonality claims:** `are-yaar.codeSwitchNote` ("one of the most common Hindi words slipped into Indian English"), `matlab.evidenceNote` ("common across spoken Hindi and Hinglish"), `slang-bole-to.contextualMeaning` ("popularized widely through Hindi cinema"), atlas theme `code-switching` ("One of the most productive patterns in Hinglish"), atlas theme `variation` ("LOKVANI documents widely attested conversational Hindi…").
- **Generational labels:** "Gen Z" (`slang-riyal`, `slang-flex-karna`), "generational" (`slang-footage-khana`), "younger urban men" (`slang-bhaisahab`), "younger people" (`zara-batana`, `suniyega` — these two are grammatical-address guidance and lower risk), "young speakers" (`slang-chill-kar`).
- **Scope asymmetry:** the 12 slang entries without `literalEnglish`, and all 13 slang entries without `situations`/`comparisons`/`linguisticNote`, present thinner lessons than the 25 expressions. Glosses were **not** invented to fill this; a reviewer should decide which literal glosses (if any) are accurate.

## 5. Duplicated or contradictory information

- No contradictory register assignments were found between an entry and its scenarios/comparisons.
- `expressions` carry `situations`/`comparisons`/`codeSwitchNote`/`atlasTags`; `slang` instead carries `limitations`. The Explorer handles both shapes conditionally, but the asymmetry is a data debt: slang entries get fewer teaching sections through no explicit decision.
- Generic (unnamed-work) grammar/dictionary references in `evidenceNote`: **seven** entries — `bas` ("documented across introductory grammars"), `aap-kahan-ja-rahe-hain` ("foundational in Hindi grammar and sociolinguistics"), `bilkul` ("general dictionaries and grammars"), `thoda-sa` ("standard Hindi reference grammars"), `ho-sakta-hai` ("introductory grammars"), `abhi-aaya` ("Hindi reference grammars"), `slang-pakka` ("general Hindi dictionaries"). Kept as-is; they are honest but not traceable to a specific source, and no citation was fabricated for them. Two further entries name a work and carry `sources`: `accha` and `zara-batana` (Snell & Weightman, *Teach Yourself Hindi*).

## 6. What was added to the evidence model

- Optional `sources[]` per entry: `{title (required), author?, publisher?, url? (https only), note?}` — populated for exactly the 4 entries whose existing notes name a work (`accha`, `zara-batana` → *Teach Yourself Hindi*; `slang-jugaad`, `slang-timepass` → *Oxford English Dictionary*). These four are the dataset's only *named published sources*; the seven generic grammar/dictionary notes in §5 and all other evidence notes are unattributed documentation claims, and all example dialogues/scenarios are illustrative (§4/§5). No publisher or URL was added where the dataset did not supply one; the UI renders `publisher` and an https link (escaped, `rel="noopener noreferrer"`) when present and never an empty source section.
- `reviewStatus` on all 38 entries, currently `pending-human-review` everywhere. The validator now **requires** the field to be present and valid on every entry.
- Validator: schema checks for both fields, plus unsupported universal/frequency claim detection (`scripts/claimCheck.js`, shared with the tests) over entry fields including `comparisons[].english/context`, `situations[]` and rendered `sources[].note` (via the shared `entryClaimFields` collector), scenarios (including distractor notes) and atlas text; acknowledged pending claims (§4) print as warnings, unacknowledged ones fail, and stale acknowledgements fail the test suite.
- UI: sources listed under Source & Evidence Note only when present; a one-line pending-review note there; About page gained an plain-language evidence/review section.
