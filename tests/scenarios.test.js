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
const engine = await import("../src/features/practice/scenarioEngine.js");
const expressions = (await import("../src/data/expressions.json", { with: { type: "json" } })).default;
const slang = (await import("../src/data/slang.json", { with: { type: "json" } })).default;
const scenarios = (await import("../src/data/scenarios.json", { with: { type: "json" } })).default;

const byId = new Map([...expressions, ...slang].map((e) => [e.id, e]));
const allIds = [...byId.keys()];
// Deterministic shuffle: identity permutation (rng always picks last index).
const identity = () => 0.999999;

test("dataset: every scenario is usable, covers all five contexts, and is labelled illustrative", () => {
  const categories = new Set(scenarios.map((s) => s.category));
  assert.deepEqual([...categories].sort(), ["classroom", "family", "friends", "respectful", "workplace"]);
  for (const scenario of scenarios) {
    assert.equal(engine.isUsableScenario(scenario, byId), true, scenario.id);
    assert.equal(scenario.evidenceStatus, "illustrative");
    assert.equal(engine.buildOptions(scenario, byId, identity).length, 4);
  }
});

test("feedback: a wrong answer names the register/intent mismatch, not just Correct/Incorrect", () => {
  const scenario = scenarios.find((s) => s.id === "classroom-professor-attention");
  const result = engine.evaluateScenario(scenario, "slang-abe", byId);
  assert.equal(result.isCorrect, false);
  assert.equal(result.needsRevision, true);
  assert.match(result.headline, /Not appropriate/);
  assert.match(result.why, /teacher|rude/i);
  assert.match(result.comparison, /calls for respectful register/);
  assert.match(result.comparison, /recorded as intimate/);
  assert.match(result.comparison, /recorded as polite/);
  assert.equal(result.correct.id, "suniyega");
});

test("feedback: a fitting answer explains why it fits and flags no revision", () => {
  const scenario = scenarios.find((s) => s.id === "friends-weekend-plans");
  const result = engine.evaluateScenario(scenario, scenario.correctId, byId);
  assert.equal(result.isCorrect, true);
  assert.equal(result.needsRevision, false);
  assert.match(result.headline, /Appropriate/);
  assert.ok(result.why.length > 20);
  assert.ok(result.watchOut.length > 0);
});

test("queue: expressions needing revision come first, other scenarios follow", () => {
  const queue = engine.buildScenarioQueue(scenarios, byId, ["suniyega"], identity);
  assert.equal(queue[0], "classroom-professor-attention");
  assert.equal(new Set(queue).size, scenarios.length);
});

test("storage: contextual answers update counters, lastWasCorrect and revision lists; reset clears them", () => {
  storage.resetPracticeProgress();
  storage.recordPracticeResult("suniyega", false, null, { contextual: true });
  storage.recordPracticeResult("bilkul", true, null, { contextual: true });

  let stats = storage.getPracticeStats(allIds);
  assert.equal(stats.contextualAttempts, 2);
  assert.equal(stats.contextualCorrect, 1);
  assert.equal(stats.contextualAccuracy, 50);
  assert.deepEqual(stats.needingRevisionIds, ["suniyega"]);
  assert.deepEqual(stats.incorrectIds, ["suniyega"]);
  // Same single SRS system: the missed contextual item is due again immediately.
  assert.ok(stats.dueIds.includes("suniyega"));

  // A later correct answer clears the revision flag but not the ever-missed record.
  storage.recordPracticeResult("suniyega", true, null, { contextual: true });
  stats = storage.getPracticeStats(allIds);
  assert.equal(stats.contextualAttempts, 3);
  assert.deepEqual(stats.needingRevisionIds, []);
  assert.deepEqual(stats.incorrectIds, ["suniyega"]);

  storage.resetPracticeProgress();
  stats = storage.getPracticeStats(allIds);
  assert.equal(stats.contextualAttempts, 0);
  assert.equal(stats.contextualAccuracy, null);
  assert.deepEqual(stats.needingRevisionIds, []);
});

test("storage: non-contextual practice does not inflate contextual counters", () => {
  storage.resetPracticeProgress();
  storage.recordPracticeResult("accha", true, "good");
  const stats = storage.getPracticeStats(allIds);
  assert.equal(stats.totalAttempts, 1);
  assert.equal(stats.contextualAttempts, 0);
});
