import test from "node:test";
import assert from "node:assert/strict";

// Same claim detection the validator runs — no duplicated regex to drift.
const { findUnsupportedClaims, ACKNOWLEDGED_PENDING_CLAIMS, entryClaimFields, isAcknowledgedClaim } = await import("../scripts/claimCheck.js");
const { deriveRegisterOptions } = await import("../src/features/explore/explorerEngine.js");

const expressions = (await import("../src/data/expressions.json", { with: { type: "json" } })).default;
const slang = (await import("../src/data/slang.json", { with: { type: "json" } })).default;
const scenarios = (await import("../src/data/scenarios.json", { with: { type: "json" } })).default;
const atlasThemes = (await import("../src/data/atlasThemes.json", { with: { type: "json" } })).default;
const all = [...expressions, ...slang];

// Collect every unsupported-claim hit with the same keying the validator uses.
function collectClaimKeys() {
  const hits = new Set();
  const check = (key, atlasKey, value) => {
    if (findUnsupportedClaims(value).length) hits.add(atlasKey ?? key);
  };
  for (const entry of all) {
    for (const { field, value } of entryClaimFields(entry)) check(`${entry.id}.${field}`, null, value);
  }
  for (const scenario of scenarios) {
    for (const field of ["situation", "whyCorrect", "evidenceNote", "relationship"]) {
      check(`${scenario.id}.${field}`, null, scenario[field]);
    }
    for (const [distractorId, note] of Object.entries(scenario.distractorNotes || {})) {
      check(`${scenario.id}.distractorNotes.${distractorId}`, null, note);
    }
  }
  const scanAtlas = (theme, value) => {
    if (typeof value === "string") check(`atlas:${theme.id}.text`, `atlas:${theme.id}`, value);
    else if (Array.isArray(value)) value.forEach((item) => scanAtlas(theme, item));
    else if (value && typeof value === "object") Object.values(value).forEach((item) => scanAtlas(theme, item));
  };
  atlasThemes.forEach((theme) => scanAtlas(theme, theme));
  return hits;
}

test("evidence schema: reviewStatus is always present and valid; sources well-formed when present", () => {
  for (const entry of all) {
    // Either value is acceptable: entries may legitimately become
    // human-reviewed after a real review. What must never happen is a
    // missing/invalid status (the validator now requires the field).
    assert.ok(["pending-human-review", "human-reviewed"].includes(entry.reviewStatus), entry.id);
    assert.ok(["documented", "illustrative", "variable"].includes(entry.evidenceStatus), entry.id);
    if (entry.sources !== undefined) {
      assert.ok(Array.isArray(entry.sources) && entry.sources.length > 0, entry.id);
      for (const src of entry.sources) {
        assert.ok(typeof src.title === "string" && src.title.trim(), `${entry.id} source title`);
        if (src.url !== undefined) assert.ok(src.url.startsWith("https://"), `${entry.id} source url`);
        for (const field of ["author", "publisher", "note"]) {
          if (src[field] !== undefined) assert.ok(typeof src[field] === "string" && src[field].trim(), `${entry.id} source ${field}`);
        }
      }
    }
  }
});

test("unsupported claims: every hit is acknowledged for human review, and no acknowledgement is stale", () => {
  const hits = collectClaimKeys();
  for (const key of hits) {
    assert.ok(ACKNOWLEDGED_PENDING_CLAIMS.has(key), `unacknowledged unsupported claim at ${key} — scope it or queue it in AUDIT.md §4 + claimCheck.js`);
  }
  for (const key of ACKNOWLEDGED_PENDING_CLAIMS) {
    assert.ok(hits.has(key), `stale acknowledgement ${key}: claim no longer present, remove it`);
  }
});

test("claim detection flags the previously missed universal claim and spares qualified statements", () => {
  assert.ok(findUnsupportedClaims("Understood across almost all age groups and regions in Hindi.").length > 0);
  assert.ok(findUnsupportedClaims("Widely observed in urban slang; no formal corpus frequency data claimed.").length > 0);
  assert.deepEqual(findUnsupportedClaims("Use with friends and classmates when praising clever improvisation."), []);
  assert.deepEqual(findUnsupportedClaims("Regional spread not independently verified."), []);
});

test("claim scan covers comparisons, situations and source notes; manage-ho-jayega hit acknowledged, synthetic hits unacknowledged", () => {
  const synthetic = {
    id: "synthetic",
    comparisons: [{ english: "another very common pairing", context: "widely documented in casual speech" }],
    situations: ["common across spoken Hindi"],
    sources: [{ title: "T", note: "extremely widespread in Hinglish" }],
  };
  const scanned = new Map(entryClaimFields(synthetic).map(({ field, value }) => [field, value]));
  for (const field of ["comparisons[0].english", "comparisons[0].context", "situations[0]", "sources[0].note"]) {
    assert.ok(scanned.has(field), `${field} must be scanned`);
    assert.ok(findUnsupportedClaims(scanned.get(field)).length > 0, `${field} claim must be detected`);
    // A new claim in the same field shape must fail validation (unacknowledged).
    assert.equal(isAcknowledgedClaim("synthetic", field), false, `${field} must not be acknowledged`);
  }
  // The one real hit in the extended fields is acknowledged (warning path)…
  assert.equal(isAcknowledgedClaim("manage-ho-jayega", "comparisons[2].context"), true);
  const manage = all.find((e) => e.id === "manage-ho-jayega");
  const hit = entryClaimFields(manage).find(({ field }) => field === "comparisons[2].context");
  assert.ok(hit && findUnsupportedClaims(hit.value).length > 0);
  // …and neighbouring unacknowledged fields on the same entry still fail.
  assert.equal(isAcknowledgedClaim("manage-ho-jayega", "comparisons[2].english"), false);
  assert.equal(isAcknowledgedClaim("manage-ho-jayega", "comparisons[1].context"), false);
});

test("Explore register options are derived from the rendered data and include every recorded register", () => {
  const options = deriveRegisterOptions(all);
  assert.equal(options[0], "All");
  for (const register of new Set(all.map((e) => e.register))) {
    assert.ok(options.includes(register), `register "${register}" unreachable in filter`);
  }
  // The one register a hard-coded list previously missed.
  assert.ok(options.includes("intimate"));
});

test("source rendering: publisher and https URL render escaped with rel=noopener; non-https and empty sources render no section", async () => {
  const values = new Map();
  globalThis.window = {
    localStorage: {
      getItem: (key) => values.get(key) ?? null,
      setItem: (key, value) => values.set(key, value),
    },
  };
  const { renderDetailPanel } = await import("../src/components/expressionCard.js");
  const base = all.find((e) => e.id === "accha");

  const html = renderDetailPanel({
    ...base,
    sources: [{ title: "T <b>Bold</b>", author: "A & B", publisher: "P & Co", url: "https://example.org/x?a=1&b=2", note: "N <i>" }],
  });
  assert.ok(html.includes("<strong>T &lt;b&gt;Bold&lt;/b&gt;</strong> — A &amp; B, P &amp; Co"));
  assert.ok(html.includes('href="https://example.org/x?a=1&amp;b=2"'));
  assert.ok(html.includes('rel="noopener noreferrer"'));
  assert.ok(!html.includes("<b>Bold</b>"));

  const unsafe = renderDetailPanel({ ...base, sources: [{ title: "X", url: "javascript:alert(1)" }] });
  assert.ok(!unsafe.includes("javascript:"));

  const empty = renderDetailPanel({ ...base, sources: [] });
  assert.ok(!empty.includes("source-list"));
});

test("data integrity: Devanagari headwords and unique glosses", () => {
  const glossSeen = new Set();
  for (const entry of all) {
    assert.ok(/[\u0900-\u097F]/.test(entry.hindi), entry.id);
    const gloss = entry.idiomaticEnglish.toLowerCase();
    assert.ok(!glossSeen.has(gloss), `duplicate gloss: ${entry.id}`);
    glossSeen.add(gloss);
  }
});
