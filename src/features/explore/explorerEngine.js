// Pure helpers for the Contextual Expression Explorer detail panel.
// Every string produced here is assembled only from fields already on the
// linked dataset entries — no new linguistic claims are introduced.

import { buildOptions, evaluateScenario, shuffleWith } from "../practice/scenarioEngine.js";

// Register chips for the Explorer filter bar, derived from the data actually
// rendered so every recorded register (including "intimate") is reachable.
export function deriveRegisterOptions(expressions) {
  return ["All", ...new Set(expressions.map((e) => e.register).filter(Boolean))];
}

// Other expressions doing the same communicative job, from curated groups.
// differenceNote is built from the alternative's own recorded fields.
export function getAlternatives(expr, byId, groups = [], limit = 3) {
  const found = new Map();
  for (const group of groups) {
    if (!group?.ids?.includes(expr.id)) continue;
    for (const id of group.ids) {
      if (id === expr.id || found.has(id) || !byId.has(id)) continue;
      const alt = byId.get(id);
      found.set(id, {
        expression: alt,
        groupLabel: group.label,
        differenceNote: `${alt.register} register — ${alt.intent}. ${alt.whenToUse}`,
      });
      if (found.size >= limit) return [...found.values()];
    }
  }
  return [...found.values()];
}

// "Common misunderstandings" derived strictly from fields present on the entry.
export function buildMisunderstandings(expr) {
  const items = [];
  if (expr.literalEnglish && expr.idiomaticEnglish && expr.literalEnglish !== expr.idiomaticEnglish) {
    items.push({
      title: "Not a word-for-word translation",
      text: `Literally “${expr.literalEnglish}”, but in conversation it conveys “${expr.idiomaticEnglish}”.`,
    });
  }
  if (expr.whenToAvoid) {
    items.push({ title: "Easy to overlook", text: expr.whenToAvoid });
  }
  if (Array.isArray(expr.comparisons) && expr.comparisons.length > 1) {
    const registers = [...new Set(expr.comparisons.map((c) => c.register))].join(", ");
    items.push({
      title: "One expression, several registers",
      text: `This entry documents ${expr.comparisons.length} variants (${registers}). The form that fits depends on who you are speaking to — compare them below rather than memorising one wording.`,
    });
  }
  if (expr.limitations) {
    items.push({ title: "Scope is narrower than it sounds", text: expr.limitations });
  }
  return items;
}

// The scenario (if any) whose correct answer is this expression.
export function findScenarioFor(exprId, scenarios = []) {
  return scenarios.find((s) => s.correctId === exprId) || null;
}

// One recall challenge per expression.
// Scenario-backed when a scenario exists; otherwise a grounded fallback whose
// options are dataset descriptions ("when to use") rather than invented text.
export function buildRecallChallenge(expr, byId, scenarios = [], rng = Math.random) {
  const scenario = findScenarioFor(expr.id, scenarios);
  if (scenario) {
    const options = buildOptions(scenario, byId, rng);
    if (options.length === 4) {
      return { kind: "scenario", scenario, correctId: expr.id, options };
    }
  }
  const distractors = shuffleWith([...byId.values()].filter((e) => e.id !== expr.id && e.whenToUse), rng).slice(0, 3);
  if (distractors.length < 3) return null;
  return {
    kind: "description",
    correctId: expr.id,
    options: shuffleWith([expr, ...distractors], rng),
  };
}

export function evaluateRecall(challenge, chosenId, byId) {
  if (challenge.kind === "scenario") {
    const result = evaluateScenario(challenge.scenario, chosenId, byId);
    return { ...result, kind: "scenario" };
  }
  const correct = byId.get(challenge.correctId);
  const chosen = byId.get(chosenId);
  const isCorrect = chosenId === challenge.correctId;
  return {
    kind: "description",
    isCorrect,
    needsRevision: !isCorrect,
    correct,
    chosen: chosen || null,
    headline: isCorrect ? "That is the fitting description." : "That description belongs to a different expression.",
    why: isCorrect
      ? `“${correct.hindi}” is used when: ${correct.whenToUse}`
      : `“${chosen?.hindi}” (${chosen?.transliteration}) is recorded for a different job: ${chosen?.intent}. Its own guidance: ${chosen?.whenToUse}`,
    comparison: chosen
      ? `“${correct.hindi}” is recorded as ${correct.register} register expressing “${correct.intent}”, while “${chosen.hindi}” is ${chosen.register} expressing “${chosen.intent}”.`
      : "",
    correctMeaning: correct?.idiomaticEnglish || "",
    watchOut: correct?.whenToAvoid || "This expression still needs revision; it will return in your spaced review.",
    evidenceStatus: correct?.evidenceStatus,
  };
}
