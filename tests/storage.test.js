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

test("Again schedules the expression immediately and reduces ease", () => {
  storage.recordPracticeResult("test-item", true, "good");
  const first = storage.recordPracticeResult("test-item", false, "again");

  assert.equal(first.intervalDays, 0);
  assert.ok(first.nextDueAt <= Date.now());
  assert.equal(first.attempts, 2);
  assert.equal(first.correctCount, 1);
  assert.equal(first.ease, 2.3);
});

test("Good and Easy schedule progressively longer intervals for a new item", () => {
  const good = storage.recordPracticeResult("good-item", true, "good");
  const easy = storage.recordPracticeResult("easy-item", true, "easy");

  assert.equal(good.intervalDays, 1);
  assert.equal(easy.intervalDays, 3);
  assert.ok(easy.nextDueAt > good.nextDueAt);
});

test("resetPracticeProgress clears review history and aggregate stats", () => {
  storage.recordPracticeResult("reset-item", true, "good");
  storage.resetPracticeProgress();
  const stats = storage.getPracticeStats(["reset-item"]);

  assert.equal(stats.reviewedCount, 0);
  assert.equal(stats.totalAttempts, 0);
  assert.equal(stats.totalCorrect, 0);
  assert.deepEqual(stats.dueIds, ["reset-item"]);
});
