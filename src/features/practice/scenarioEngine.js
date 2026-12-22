// Pure logic for situation practice: queue ordering, options, feedback.
// Feedback text comes from scenarios.json + the linked entries' own guidance —
// nothing here invents register claims beyond what the dataset already states.

export const SCENARIO_CATEGORIES = [
  ["all", "All situations"],
  ["friends", "Friends & casual"],
  ["family", "Family"],
  ["classroom", "Classroom & college"],
  ["workplace", "Workplace"],
  ["respectful", "Respectful"],
];

export function shuffleWith(items, rng = Math.random) {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export function isUsableScenario(scenario, byId) {
  if (!scenario?.correctId || !byId.has(scenario.correctId)) return false;
  const ids = [scenario.correctId, ...(scenario.distractorIds || [])];
  return ids.length === 4 && new Set(ids).size === 4 && ids.every((id) => byId.has(id));
}

export function filterScenarios(scenarios, category) {
  if (!category || category === "all") return [...scenarios];
  return scenarios.filter((s) => s.category === category);
}

// Revision first (expressions whose last contextual/reveal answer was wrong),
// then shuffled remainder — so retry uses the existing SRS due state, no second scheduler.
export function buildScenarioQueue(scenarios, byId, needingRevisionIds = [], rng = Math.random) {
  const usable = scenarios.filter((s) => isUsableScenario(s, byId));
  const revision = new Set(needingRevisionIds);
  const first = usable.filter((s) => revision.has(s.correctId));
  const rest = usable.filter((s) => !revision.has(s.correctId));
  return [...shuffleWith(first, rng), ...shuffleWith(rest, rng)].map((s) => s.id);
}

export function buildOptions(scenario, byId, rng = Math.random) {
  if (!isUsableScenario(scenario, byId)) return [];
  const entries = [scenario.correctId, ...scenario.distractorIds].map((id) => byId.get(id));
  return shuffleWith(entries, rng);
}

export function evaluateScenario(scenario, chosenId, byId) {
  const correct = byId.get(scenario.correctId);
  const chosen = byId.get(chosenId);
  const isCorrect = chosenId === scenario.correctId;

  const why = isCorrect
    ? scenario.whyCorrect
    : scenario.distractorNotes?.[chosenId] ?? chosen?.whenToAvoid ?? correct.whenToUse;

  // Contextual contrast: names the register/intent gap rather than "wrong".
  // The situation's expected register and an entry's recorded register label are
  // reported separately so the two vocabularies are not presented as one taxonomy.
  let comparison = "";
  if (!isCorrect && chosen) {
    comparison =
      `This situation calls for ${scenario.registerNeed} register. ` +
      `You chose “${chosen.hindi}” (${chosen.transliteration}) — recorded as ${chosen.register}, expressing “${chosen.intent}”. ` +
      `The fitting expression, “${correct.hindi}”, is recorded as ${correct.register} and expresses “${correct.intent}”.`;
  } else if (correct) {
    comparison =
      `Fit check: “${correct.hindi}” is recorded as ${correct.register} register — “${correct.whenToUse}”`;
  }

  return {
    isCorrect,
    needsRevision: !isCorrect,
    correct,
    chosen: chosen || null,
    headline: isCorrect ? "Appropriate for this situation." : "Not appropriate for this situation.",
    why,
    comparison,
    correctMeaning: correct?.idiomaticEnglish || "",
    watchOut: correct?.whenToAvoid || "",
    evidenceStatus: correct?.evidenceStatus || scenario.evidenceStatus,
  };
}
