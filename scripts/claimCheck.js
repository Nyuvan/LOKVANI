// Shared unsupported-claim detection for the dataset validator and tests.
// HARD: universal geography/demographic claims — must be scoped or removed,
// unless explicitly acknowledged below as pending fluent-speaker review.
// REVIEW: broad frequency/widespreadness claims — same handling, but they are
// frequency assertions, not geography. Acknowledged entries are queued in
// AUDIT.md section 4; an unacknowledged match fails validation so new claims
// cannot slip in silently. Appropriately qualified statements (e.g. "no formal
// corpus frequency data claimed") do not match on their own.

export const HARD_CLAIM =
  /\b(across (all of )?India|pan-India|most Indians|all Indians|every Indian|across North India|across South India|throughout India|everywhere in India|across almost all\b[^.]{0,40}\b(age groups?|regions?|India|Indians?)\b|almost all (age groups?|regions?)\b|almost any situation)\b/i;

export const REVIEW_CLAIM =
  /\b(widely (documented|noted|observed|considered|used|recognized|attested)|very common|extremely widespread|most (common|productive)|one of the most common|much more common|common across|common in (urban|informal)|popularized widely|understood across)\b/i;

export function findUnsupportedClaims(text) {
  if (typeof text !== "string") return [];
  const found = [];
  for (const match of text.matchAll(new RegExp(HARD_CLAIM.source, "gi"))) {
    found.push({ kind: "universal", match: match[0] });
  }
  for (const match of text.matchAll(new RegExp(REVIEW_CLAIM.source, "gi"))) {
    found.push({ kind: "frequency", match: match[0] });
  }
  return found;
}

// Every user-facing language field of an entry that the validator and tests
// scan for unsupported claims: top-level prose fields, per-comparison
// english/context, situations[], and rendered source notes. Keys follow the
// same `${ownerId}.${field}` shape used for acknowledgements below.
export const ENTRY_CLAIM_FIELDS = [
  "contextualMeaning", "tone", "whenToUse", "whenToAvoid", "limitations",
  "evidenceNote", "linguisticNote", "codeSwitchNote", "idiomaticEnglish",
  "intent", "exampleConversation",
];

export function entryClaimFields(entry) {
  const fields = [];
  if (!entry || typeof entry !== "object") return fields;
  for (const field of ENTRY_CLAIM_FIELDS) {
    if (typeof entry[field] === "string") fields.push({ field, value: entry[field] });
  }
  if (Array.isArray(entry.comparisons)) {
    entry.comparisons.forEach((comp, i) => {
      for (const field of ["english", "context"]) {
        if (typeof comp?.[field] === "string") fields.push({ field: `comparisons[${i}].${field}`, value: comp[field] });
      }
    });
  }
  if (Array.isArray(entry.situations)) {
    entry.situations.forEach((text, i) => {
      if (typeof text === "string") fields.push({ field: `situations[${i}]`, value: text });
    });
  }
  if (Array.isArray(entry.sources)) {
    entry.sources.forEach((src, i) => {
      if (typeof src?.note === "string") fields.push({ field: `sources[${i}].note`, value: src.note });
    });
  }
  return fields;
}

// Claims present in the current dataset that cannot be adjudicated from this
// repo. Left as written, queued for fluent-speaker review in AUDIT.md §4.
// Keys are `<ownerId>.<field>` (for scenario distractor notes:
// `<scenarioId>.distractorNotes.<distractorId>`; for atlas themes:
// `atlas:<themeId>.<field>`). An acknowledged key that no longer matches
// anything should be removed — the test suite checks for stale entries.
export const ACKNOWLEDGED_PENDING_CLAIMS = new Set([
  "theek-hai.evidenceNote",
  "koi-baat-nahi.whenToUse",
  "koi-baat-nahi.evidenceNote",
  "khana-kha-liya.evidenceNote",
  "are-yaar.codeSwitchNote",
  "are-yaar.evidenceNote",
  "matlab.evidenceNote",
  "mera-matlab-woh-nahi-tha.codeSwitchNote",
  "mera-matlab-woh-nahi-tha.evidenceNote",
  "slang-mast.limitations",
  "slang-chill-kar.contextualMeaning",
  "slang-scene-kya-hai.evidenceNote",
  "slang-footage-khana.limitations",
  "slang-pakka.limitations",
  "slang-timepass.limitations",
  "slang-sorted-hai.limitations",
  "slang-bole-to.contextualMeaning",
  "slang-bole-to.evidenceNote",
  "slang-abe.contextualMeaning",
  "slang-abe.whenToAvoid",
  "manage-ho-jayega.comparisons[2].context",
  "classroom-professor-attention.distractorNotes.slang-abe",
  "atlas:code-switching", // body: "One of the most productive patterns…"
  "atlas:variation", // summary: "widely attested conversational Hindi"
]);

// Single acknowledgement rule shared by validator and tests: exact
// `<ownerId>.<field>` key, or the theme-wide `atlas:<themeId>` key for atlas text.
export function isAcknowledgedClaim(ownerId, field) {
  if (ACKNOWLEDGED_PENDING_CLAIMS.has(`${ownerId}.${field}`)) return true;
  return String(ownerId).startsWith("atlas:") && ACKNOWLEDGED_PENDING_CLAIMS.has(ownerId);
}
