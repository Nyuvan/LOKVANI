// Pure derivations for the Learning Hub. Everything here reads the existing
// practice review records / activity log produced by storage.js — this module
// never schedules reviews or records results itself.

import { evaluateScenario, shuffleWith } from "../practice/scenarioEngine.js";
import { buildRecallChallenge, evaluateRecall, findScenarioFor } from "../explore/explorerEngine.js";

export const DAY_MS = 24 * 60 * 60 * 1000;

function missedCount(review) {
  return Math.max(0, (review?.attempts || 0) - (review?.correctCount || 0));
}

function accuracyOf(review) {
  const attempts = review?.attempts || 0;
  return attempts ? Math.round(((review.correctCount || 0) / attempts) * 100) : null;
}

// Honest learner-state labels. "Mastered" requires repeated success over a
// lengthening interval — never a single correct answer.
export function classifyExpression(review) {
  if (!review || !(review.attempts > 0)) return "new";
  const lastCorrect = review.lastWasCorrect;
  const struggling =
    lastCorrect === false || (lastCorrect === undefined && missedCount(review) > 0);
  if (struggling) return "struggling";
  if (review.attempts >= 3 && lastCorrect === true && (review.intervalDays || 0) >= 7) return "mastered";
  if (review.attempts >= 2 && lastCorrect === true) return "remembered";
  return "learning";
}

// Transparent priority: how overdue, how often missed, last answer wrong,
// and how long since it was last reviewed all push an expression up the queue.
export function priorityScore(review, now = Date.now()) {
  if (!review) return 0;
  const overdueDays = Math.max(0, (now - (review.nextDueAt || 0)) / DAY_MS);
  const sinceDays = review.lastReviewedAt ? Math.max(0, (now - review.lastReviewedAt) / DAY_MS) : 0;
  return (
    overdueDays * 2 +
    missedCount(review) * 3 +
    (review.lastWasCorrect === false ? 4 : 0) +
    Math.min(sinceDays, 30) * 0.25
  );
}

export function describeReason(review, now = Date.now()) {
  const parts = [];
  const overdueDays = Math.floor((now - (review.nextDueAt || 0)) / DAY_MS);
  if (overdueDays >= 1) parts.push(`overdue by ${overdueDays}d`);
  else if ((review.nextDueAt || 0) <= now) parts.push("due now");
  const missed = missedCount(review);
  if (missed) parts.push(`missed ${missed} of ${review.attempts}`);
  if (review.lastWasCorrect === false) parts.push("last answer incorrect");
  const sinceDays = review.lastReviewedAt ? Math.floor((now - review.lastReviewedAt) / DAY_MS) : 0;
  if (sinceDays >= 7) parts.push(`not reviewed for ${sinceDays}d`);
  return parts.join(" · ") || "due for review";
}

// Reviewed expressions that are due, most urgent first. Unreviewed expressions
// are "new", not due — they are never listed here.
export function buildReviewQueue(reviews = {}, byId, now = Date.now()) {
  return Object.entries(reviews)
    .filter(([id, review]) => byId.has(id) && review && review.attempts > 0 && (review.nextDueAt || 0) <= now)
    .map(([id, review]) => ({ id, review, score: priorityScore(review, now) }))
    .sort((a, b) => b.score - a.score || (a.review.lastReviewedAt || 0) - (b.review.lastReviewedAt || 0))
    .map((entry) => entry.id);
}

function windowStats(activity, from, to) {
  const inWindow = activity.filter((e) => e.at >= from && e.at < to);
  const correct = inWindow.filter((e) => e.correct).length;
  return {
    attempts: inWindow.length,
    correct,
    accuracy: inWindow.length ? Math.round((correct / inWindow.length) * 100) : null,
    activeDays: new Set(inWindow.map((e) => new Date(e.at).toDateString())).size,
  };
}

export function deriveLearningStats(data, byId, now = Date.now()) {
  const reviews = data.reviews || {};
  const allIds = [...byId.keys()];
  const byClass = { new: [], learning: [], remembered: [], mastered: [], struggling: [] };
  for (const id of allIds) byClass[classifyExpression(reviews[id])].push(id);

  const dueIds = buildReviewQueue(reviews, byId, now);
  const attemptedIds = allIds.filter((id) => (reviews[id]?.attempts || 0) > 0);

  const activity = Array.isArray(data.activity) ? data.activity : [];
  const last7 = windowStats(activity, now - 7 * DAY_MS, now + 1);
  const prev7 = windowStats(activity, now - 14 * DAY_MS, now - 7 * DAY_MS);
  let trend;
  let trendText;
  if (last7.accuracy === null || prev7.accuracy === null) {
    trend = "insufficient";
    trendText = "Not enough recorded activity yet to compare weeks — a trend needs attempts in both of the last two weeks.";
  } else if (last7.accuracy - prev7.accuracy >= 5) {
    trend = "improving";
    trendText = `Recall accuracy is up: ${prev7.accuracy}% → ${last7.accuracy}% (last 7 days vs the week before).`;
  } else if (prev7.accuracy - last7.accuracy >= 5) {
    trend = "easing";
    trendText = `Recall accuracy is down this week (was ${prev7.accuracy}%, now ${last7.accuracy}%). The due list below is the fastest way back.`;
  } else {
    trend = "steady";
    trendText = `Recall accuracy is holding steady (${last7.accuracy}% in the last 7 days).`;
  }

  const hardestIds = attemptedIds
    .filter((id) => (reviews[id]?.attempts || 0) >= 2 && missedCount(reviews[id]) > 0)
    .sort((a, b) => missedCount(reviews[b]) - missedCount(reviews[a]) || (accuracyOf(reviews[a]) ?? 0) - (accuracyOf(reviews[b]) ?? 0))
    .slice(0, 5);

  const easierIds = [...byClass.mastered, ...byClass.remembered]
    .sort((a, b) => (reviews[b]?.intervalDays || 0) - (reviews[a]?.intervalDays || 0))
    .slice(0, 5);

  return {
    exploredCount: (data.exploredIds || []).filter((id) => byId.has(id)).length,
    savedCount: data.savedCount || 0,
    totalExpressions: allIds.length,
    attemptedCount: attemptedIds.length,
    rememberedIds: byClass.remembered,
    masteredIds: byClass.mastered,
    strugglingIds: byClass.struggling,
    learningIds: byClass.learning,
    dueIds,
    accuracy: data.totalAttempts > 0 ? Math.round((data.totalCorrect / data.totalAttempts) * 100) : null,
    contextualAccuracy: data.contextualAttempts > 0 ? Math.round((data.contextualCorrect / data.contextualAttempts) * 100) : null,
    last7,
    prev7,
    trend,
    trendText,
    hardestIds,
    easierIds,
    recentActivity: [...activity].slice(-5).reverse(),
    hasHistory: (data.totalAttempts || 0) > 0 || (data.exploredIds || []).length > 0 || (data.savedCount || 0) > 0,
  };
}

// A short session from the prioritised due queue (or brand-new expressions when
// nothing is due): mostly recall challenges, with situation questions for
// queued expressions that have a scenario. Quotas keep it to ~5 questions.
export function buildDailySession({ reviews = {}, byId, scenarios = [], now = Date.now(), rng = Math.random, recallLimit = 3, situationLimit = 2 } = {}) {
  let queue = buildReviewQueue(reviews, byId, now);
  if (queue.length === 0) {
    queue = shuffleWith([...byId.keys()].filter((id) => !(reviews[id]?.attempts > 0)), rng);
  }

  const recallItems = [];
  const situationItems = [];
  for (const id of queue) {
    if (recallItems.length >= recallLimit && situationItems.length >= situationLimit) break;
    const expr = byId.get(id);
    const scenario = findScenarioFor(id, scenarios);
    if (scenario && situationItems.length < situationLimit) {
      situationItems.push({ kind: "scenario", expressionId: id, scenario });
    } else if (recallItems.length < recallLimit) {
      const challenge = buildRecallChallenge(expr, byId, scenarios, rng);
      if (challenge) recallItems.push({ kind: "recall", expressionId: id, challenge });
    }
  }
  // If quotas left space (e.g. no scenarios in queue), top up with recall items.
  for (const id of queue) {
    if (recallItems.length + situationItems.length >= recallLimit + situationLimit) break;
    if (recallItems.some((i) => i.expressionId === id) || situationItems.some((i) => i.expressionId === id)) continue;
    const challenge = buildRecallChallenge(byId.get(id), byId, scenarios, rng);
    if (challenge) recallItems.push({ kind: "recall", expressionId: id, challenge });
  }

  const items = [];
  while (recallItems.length || situationItems.length) {
    if (recallItems.length) items.push(recallItems.shift());
    if (situationItems.length) items.push(situationItems.shift());
  }
  return { items, dueCount: buildReviewQueue(reviews, byId, now).length };
}

export function evaluateSessionAnswer(item, chosenId, byId) {
  if (item.kind === "scenario") {
    return { ...evaluateScenario(item.scenario, chosenId, byId), contextual: true };
  }
  return { ...evaluateRecall(item.challenge, chosenId, byId), contextual: false };
}

export function summarizeSession(answers) {
  const correct = answers.filter((a) => a.correct).length;
  return {
    total: answers.length,
    correct,
    accuracy: answers.length ? Math.round((correct / answers.length) * 100) : null,
    missedIds: [...new Set(answers.filter((a) => !a.correct).map((a) => a.expressionId))],
  };
}

// Pathways derived only from data already in the app: scenario categories and
// the recorded register field. Nothing here invents membership.
export function buildPathways(expressions, scenarios = []) {
  const scenarioIdsFor = (categories) =>
    expressions.filter((e) => scenarios.some((s) => categories.includes(s.category) && s.correctId === e.id)).map((e) => e.id);
  const defs = [
    { id: "everyday", label: "Everyday communication", blurb: "Expressions practised in friends-and-family scenarios.", ids: scenarioIdsFor(["friends", "family"]) },
    { id: "academic", label: "Academic communication", blurb: "Classroom and college expressions, plus college slang entries.", ids: [...new Set([...scenarioIdsFor(["classroom"]), ...expressions.filter((e) => e.category === "College & youth").map((e) => e.id)])] },
    { id: "workplace", label: "Workplace communication", blurb: "Expressions practised in professional scenarios.", ids: scenarioIdsFor(["workplace"]) },
    { id: "respectful", label: "Respectful conversations", blurb: "Expressions practised where respect and formality matter.", ids: scenarioIdsFor(["respectful"]) },
    { id: "code-switching", label: "Hindi–English code-switching", blurb: "Entries recorded as code-switched.", ids: expressions.filter((e) => e.register === "code-switched").map((e) => e.id) },
  ];
  return defs
    .map((p) => ({ ...p, expressionIds: expressions.filter((e) => p.ids.includes(e.id)).map((e) => e.id) }))
    .filter((p) => p.expressionIds.length > 0);
}

export function pathwayProgress(pathway, reviews = {}) {
  const attempted = pathway.expressionIds.filter((id) => (reviews[id]?.attempts || 0) > 0).length;
  const mastered = pathway.expressionIds.filter((id) => classifyExpression(reviews[id]) === "mastered").length;
  return { total: pathway.expressionIds.length, attempted, mastered };
}
