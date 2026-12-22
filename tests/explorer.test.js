import test from "node:test";
import assert from "node:assert/strict";

const values = new Map();
globalThis.window = {
  localStorage: {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
  },
};

const storage = await import("../src/js/storage.js");
const explorer = await import("../src/features/explore/explorerEngine.js");
const expressions = (await import("../src/data/expressions.json", { with: { type: "json" } })).default;
const slang = (await import("../src/data/slang.json", { with: { type: "json" } })).default;
const scenarios = (await import("../src/data/scenarios.json", { with: { type: "json" } })).default;
const alternativesData = (await import("../src/data/alternatives.json", { with: { type: "json" } })).default;

const byId = new Map([...expressions, ...slang].map((e) => [e.id, e]));
const rng = () => 0.999999;

test("alternatives: same-job expressions resolve, exclude self, and use only their recorded fields", () => {
  const result = explorer.getAlternatives(byId.get("pareshan-mat-ho"), byId, alternativesData.groups);
  assert.ok(result.length >= 2 && result.length <= 3);
  for (const { expression, differenceNote } of result) {
    assert.notEqual(expression.id, "pareshan-mat-ho");
    assert.match(differenceNote, new RegExp(expression.register.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
    assert.ok(differenceNote.includes(expression.whenToUse));
  }
  // Every entry is covered by at least one group.
  for (const expr of byId.values()) {
    assert.ok(explorer.getAlternatives(expr, byId, alternativesData.groups).length >= 1, expr.id);
  }
});

test("misunderstandings: literal trap only where a literal differs, always from entry fields", () => {
  const accha = explorer.buildMisunderstandings(byId.get("accha"));
  assert.equal(accha[0].title, "Not a word-for-word translation");
  assert.match(accha[0].text, /Literally “Good”/);
  const titles = accha.map((i) => i.title);
  assert.ok(titles.includes("Easy to overlook"));
  assert.ok(titles.includes("One expression, several registers"));

  // Slang entry without a literal gloss pattern gets no fabricated literal trap.
  const chill = byId.get("slang-chill-kar");
  const items = explorer.buildMisunderstandings(chill);
  assert.ok(!items.some((i) => i.title === "Not a word-for-word translation"));
  assert.ok(items.some((i) => i.text === chill.whenToAvoid));
  assert.ok(items.some((i) => i.text === chill.limitations));
});

test("recall challenge: scenario-backed where a scenario exists, grounded description otherwise", () => {
  const backed = explorer.buildRecallChallenge(byId.get("suniyega"), byId, scenarios, rng);
  assert.equal(backed.kind, "scenario");
  assert.equal(backed.options.length, 4);

  const fallback = explorer.buildRecallChallenge(byId.get("accha"), byId, scenarios, rng);
  assert.equal(fallback.kind, "description");
  assert.equal(fallback.options.length, 4);
  assert.ok(fallback.options.some((o) => o.id === "accha"));
  // Description options are verbatim dataset guidance, never invented text.
  for (const opt of fallback.options) assert.equal(opt.whenToUse, byId.get(opt.id).whenToUse);
});

test("recall feedback: wrong answers explain the alternative and flag revision; right answers do not", () => {
  const challenge = explorer.buildRecallChallenge(byId.get("accha"), byId, scenarios, rng);
  const wrongId = challenge.options.find((o) => o.id !== "accha").id;
  const wrong = explorer.evaluateRecall(challenge, wrongId, byId);
  assert.equal(wrong.isCorrect, false);
  assert.equal(wrong.needsRevision, true);
  assert.match(wrong.why, /different job/);
  assert.match(wrong.comparison, /recorded as/);

  const right = explorer.evaluateRecall(challenge, "accha", byId);
  assert.equal(right.isCorrect, true);
  assert.equal(right.needsRevision, false);
  assert.ok(right.why.includes(byId.get("accha").whenToUse));

  const scenarioChallenge = explorer.buildRecallChallenge(byId.get("suniyega"), byId, scenarios, rng);
  const sw = explorer.evaluateRecall(scenarioChallenge, "slang-abe", byId);
  assert.equal(sw.kind, "scenario");
  assert.match(sw.headline, /Not appropriate/);
});

test("storage: practice focus is one-shot and clears after consumption", () => {
  storage.setPracticeFocus({ expressionId: "accha", scenarioId: "friends-venting" });
  assert.deepEqual(storage.consumePracticeFocus(), { expressionId: "accha", scenarioId: "friends-venting" });
  assert.deepEqual(storage.consumePracticeFocus(), { expressionId: null, scenarioId: null });

  storage.setPracticeFocus({ expressionId: "bilkul" });
  assert.deepEqual(storage.consumePracticeFocus(), { expressionId: "bilkul", scenarioId: null });
});

test("storage: legacy preferences without focus fields read as null and round-trip", () => {
  const raw = JSON.stringify({ saved: {}, history: [], practice: { reviews: {}, totalAttempts: 0, totalCorrect: 0 }, preferences: { lastView: "explore" } });
  values.set("lokvani_state_v1", raw);
  assert.deepEqual(storage.consumePracticeFocus(), { expressionId: null, scenarioId: null });
  storage.setPracticeFocus({ expressionId: "accha" });
  const saved = JSON.parse(values.get("lokvani_state_v1"));
  assert.equal(saved.preferences.practiceFocusExpressionId, "accha");
  assert.equal(saved.preferences.lastView, "explore");
});
