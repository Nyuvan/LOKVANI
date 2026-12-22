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
const learn = await import("../src/features/learn/learningEngine.js");
const expressions = (await import("../src/data/expressions.json", { with: { type: "json" } })).default;
const slang = (await import("../src/data/slang.json", { with: { type: "json" } })).default;
const scenarios = (await import("../src/data/scenarios.json", { with: { type: "json" } })).default;

const byId = new Map([...expressions, ...slang].map((e) => [e.id, e]));
const allIds = [...byId.keys()];
const NOW = Date.UTC(2026, 11, 22, 12, 0, 0);
const DAY = learn.DAY_MS;
const rng = () => 0.999999;

function review(overrides = {}) {
  return {
    intervalDays: 1, ease: 2.5, nextDueAt: NOW - DAY, lastReviewedAt: NOW - 5 * DAY,
    attempts: 2, correctCount: 1, lastWasCorrect: true, ...overrides,
  };
}

test("classification: mastered needs repeated success over a 7+ day interval, never one answer", () => {
  assert.equal(learn.classifyExpression(undefined), "new");
  assert.equal(learn.classifyExpression(review({ attempts: 1, correctCount: 1, intervalDays: 1 })), "learning");
  assert.equal(learn.classifyExpression(review({ attempts: 2, correctCount: 2, intervalDays: 1 })), "remembered");
  assert.equal(learn.classifyExpression(review({ attempts: 3, correctCount: 3, intervalDays: 7 })), "mastered");
  assert.equal(learn.classifyExpression(review({ attempts: 3, correctCount: 3, intervalDays: 6 })), "remembered");
  assert.equal(learn.classifyExpression(review({ lastWasCorrect: false })), "struggling");
  // Legacy record without lastWasCorrect: misses still mean struggling.
  const legacy = review({ attempts: 3, correctCount: 1 });
  delete legacy.lastWasCorrect;
  assert.equal(learn.classifyExpression(legacy), "struggling");
});

test("review queue: overdue + repeatedly missed outranks merely due; unreviewed are not due", () => {
  const reviews = {
    accha: review({ nextDueAt: NOW - 10 * DAY, attempts: 5, correctCount: 1, lastWasCorrect: false, lastReviewedAt: NOW - 20 * DAY }),
    bilkul: review({ nextDueAt: NOW - DAY, attempts: 2, correctCount: 2, lastWasCorrect: true, lastReviewedAt: NOW - DAY }),
    bas: review({ nextDueAt: NOW + DAY, attempts: 2, correctCount: 2 }), // not due yet
  };
  const queue = learn.buildReviewQueue(reviews, byId, NOW);
  assert.equal(queue[0], "accha");
  assert.ok(queue.includes("bilkul"));
  assert.ok(!queue.includes("bas"));
  assert.ok(!queue.includes("matlab")); // never reviewed → new, not due
  assert.match(learn.describeReason(reviews.accha, NOW), /overdue by 10d/);
  assert.match(learn.describeReason(reviews.accha, NOW), /missed 4 of 5/);
});

test("stats from empty and legacy-shaped data: no invented history", () => {
  const empty = learn.deriveLearningStats(
    { reviews: {}, exploredIds: [], savedCount: 0, totalAttempts: 0, totalCorrect: 0, contextualAttempts: 0, contextualCorrect: 0, activity: [] },
    byId, NOW
  );
  assert.equal(empty.hasHistory, false);
  assert.equal(empty.accuracy, null);
  assert.equal(empty.trend, "insufficient");
  assert.equal(empty.masteredIds.length, 0);
  assert.equal(empty.dueIds.length, 0);

  // Legacy learners have attempts but no activity log: trend stays insufficient,
  // and the UI copy path stays honest rather than fabricating weeks.
  const legacy = learn.deriveLearningStats(
    { reviews: { accha: review() }, exploredIds: ["accha"], savedCount: 1, totalAttempts: 2, totalCorrect: 1, contextualAttempts: 0, contextualCorrect: 0, activity: [] },
    byId, NOW
  );
  assert.equal(legacy.hasHistory, true);
  assert.equal(legacy.trend, "insufficient");
  assert.equal(legacy.last7.attempts, 0);
});

test("trend: compares last 7 days with the week before only when both have attempts", () => {
  const act = (daysAgo, correct) => ({ at: NOW - daysAgo * DAY, expressionId: "accha", correct });
  const data = {
    reviews: {}, exploredIds: ["accha"], savedCount: 0, totalAttempts: 8, totalCorrect: 5,
    contextualAttempts: 0, contextualCorrect: 0,
    activity: [act(10, false), act(10, false), act(9, true), act(8, false), act(3, true), act(2, true), act(1, true), act(1, false)],
  };
  const stats = learn.deriveLearningStats(data, byId, NOW);
  assert.equal(stats.prev7.accuracy, 25);
  assert.equal(stats.last7.accuracy, 75);
  assert.equal(stats.trend, "improving");
  assert.ok(stats.last7.activeDays >= 2);
});

test("storage: correct/incorrect answers flow through the one recording path (reviews, activity, counters)", () => {
  storage.resetPracticeProgress();
  values.set("lokvani_state_v1", JSON.stringify({
    saved: {}, history: [], practice: { reviews: {}, totalAttempts: 0, totalCorrect: 0 }, preferences: { lastView: "learn" },
  }));

  storage.recordPracticeResult("accha", false);
  let data = storage.getLearningData(allIds);
  assert.equal(data.activity.length, 1);
  assert.equal(data.activity[0].correct, false);
  assert.equal(learn.classifyExpression(data.reviews.accha), "struggling");
  assert.equal(data.contextualAttempts, 0);

  storage.recordPracticeResult("accha", true);
  storage.recordPracticeResult("accha", true, "good");
  data = storage.getLearningData(allIds);
  assert.equal(data.activity.length, 3);
  assert.equal(data.totalAttempts, 3);
  // 2 correct of 3 with a lengthening interval is remembered/learning movement, via the same scheduler.
  const stats = learn.deriveLearningStats(data, byId, Date.now());
  assert.equal(stats.attemptedCount, 1);
  assert.equal(stats.accuracy, 67);

  storage.resetPracticeProgress();
  data = storage.getLearningData(allIds);
  assert.equal(data.activity.length, 0);
  assert.equal(data.totalAttempts, 0);
});

test("storage: exploredIds accumulate beyond the capped recent-history list", () => {
  values.set("lokvani_state_v1", JSON.stringify({
    saved: {}, history: ["accha"], practice: { reviews: {}, totalAttempts: 0, totalCorrect: 0 }, preferences: { lastView: "explore" },
  }));
  // Legacy seed: explored set starts from history, not zero.
  assert.deepEqual(storage.getLearningData(allIds).exploredIds, ["accha"]);
  for (let i = 0; i < 15; i += 1) storage.recordExplored(allIds[i]);
  storage.recordExplored("accha"); // duplicate does not double-count
  assert.equal(storage.getLearningData(allIds).exploredIds.length, 15);
  assert.equal(storage.getExploredHistory().length, 12);
});

test("daily session: due-first, scenario quota, recall quota, and new-expression fallback", () => {
  const reviews = {
    suniyega: review({ attempts: 4, correctCount: 1, lastWasCorrect: false }), // has a scenario
    accha: review({ attempts: 3, correctCount: 2 }),
    bilkul: review({ attempts: 3, correctCount: 2, nextDueAt: NOW - 2 * DAY }),
    matlab: review({ attempts: 2, correctCount: 1, nextDueAt: NOW - 3 * DAY }),
  };
  const session = learn.buildDailySession({ reviews, byId, scenarios, now: NOW, rng });
  assert.ok(session.items.length >= 3 && session.items.length <= 5);
  assert.equal(session.dueCount, 4);
  const kinds = session.items.map((i) => i.kind);
  assert.ok(kinds.includes("scenario"), kinds.join(","));
  for (const item of session.items) {
    assert.ok(byId.has(item.expressionId));
    if (item.kind === "scenario") assert.equal(item.scenario.correctId, item.expressionId);
    else assert.equal(item.challenge.options.length, 4);
  }

  const fresh = learn.buildDailySession({ reviews: {}, byId, scenarios, now: NOW, rng });
  assert.equal(fresh.dueCount, 0);
  assert.ok(fresh.items.length > 0); // introduces new expressions instead of an empty session
  assert.ok(fresh.items.every((i) => byId.has(i.expressionId)));
});

test("session completion: answers summarise without double-recording or duplicate items", () => {
  const session = learn.buildDailySession({ reviews: { suniyega: review() }, byId, scenarios, now: NOW, rng });
  const ids = session.items.map((i) => i.expressionId);
  assert.equal(new Set(ids).size, ids.length);

  const answers = session.items.map((item, i) => {
    const result = learn.evaluateSessionAnswer(item, item.expressionId, byId);
    return { expressionId: item.expressionId, kind: item.kind, correct: i === 0 ? result.isCorrect : true };
  });
  const summary = learn.summarizeSession(answers);
  assert.equal(summary.total, session.items.length);
  assert.equal(summary.correct, answers.filter((a) => a.correct).length);

  const scenarioItem = session.items.find((i) => i.kind === "scenario");
  if (scenarioItem) {
    const wrong = learn.evaluateSessionAnswer(scenarioItem, scenarioItem.scenario.distractorIds[0], byId);
    assert.equal(wrong.isCorrect, false);
    assert.equal(wrong.contextual, true);
  }
});

test("pathways: derived membership only references real entries and stays non-empty", () => {
  const pathways = learn.buildPathways(expressions.concat(slang), scenarios);
  const labels = pathways.map((p) => p.label);
  for (const expected of ["Everyday communication", "Academic communication", "Workplace communication", "Respectful conversations", "Hindi–English code-switching"]) {
    assert.ok(labels.includes(expected), expected);
  }
  for (const pathway of pathways) {
    assert.ok(pathway.expressionIds.length > 0, pathway.id);
    for (const id of pathway.expressionIds) assert.ok(byId.has(id), `${pathway.id}:${id}`);
    const progress = learn.pathwayProgress(pathway, {});
    assert.equal(progress.total, pathway.expressionIds.length);
    assert.equal(progress.attempted, 0);
  }
  const codeSwitching = pathways.find((p) => p.id === "code-switching");
  assert.ok(codeSwitching.expressionIds.every((id) => byId.get(id).register === "code-switched"));
});
