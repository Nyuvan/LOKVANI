import expressions from "../src/data/expressions.json" with { type: "json" };
import slang from "../src/data/slang.json" with { type: "json" };
import atlasThemes from "../src/data/atlasThemes.json" with { type: "json" };
import scenarios from "../src/data/scenarios.json" with { type: "json" };
import alternativesData from "../src/data/alternatives.json" with { type: "json" };

const errors = [];
const allowedEvidence = new Set(["documented", "illustrative", "variable"]);
const requiredExpressionFields = [
  "id",
  "hindi",
  "transliteration",
  "idiomaticEnglish",
  "intent",
  "contextualMeaning",
  "tone",
  "register",
  "category",
  "whenToUse",
  "whenToAvoid",
  "evidenceNote",
];

function validateEntries(label, entries) {
  if (!Array.isArray(entries)) {
    errors.push(`${label} must be an array.`);
    return;
  }

  const ids = new Set();
  for (const [index, entry] of entries.entries()) {
    const location = `${label}[${index}]`;
    if (!entry || typeof entry !== "object" || Array.isArray(entry)) {
      errors.push(`${location} must be an object.`);
      continue;
    }

    for (const field of requiredExpressionFields) {
      if (typeof entry[field] !== "string" || !entry[field].trim()) {
        errors.push(`${location}.${field} must be a non-empty string.`);
      }
    }

    if (typeof entry.id === "string") {
      if (ids.has(entry.id)) errors.push(`${location} duplicates id "${entry.id}".`);
      ids.add(entry.id);
    }

    if (!allowedEvidence.has(entry.evidenceStatus)) {
      errors.push(`${location}.evidenceStatus must be documented, illustrative, or variable.`);
    }

    if (entry.comparisons !== undefined && !Array.isArray(entry.comparisons)) {
      errors.push(`${location}.comparisons must be an array when present.`);
    }
  }
}

validateEntries("expressions", expressions);
validateEntries("slang", slang);

if (!Array.isArray(atlasThemes)) {
  errors.push("atlasThemes must be an array.");
} else {
  const ids = new Set();
  for (const [index, theme] of atlasThemes.entries()) {
    if (!theme?.id || !theme?.tag || !Array.isArray(theme.body) || !Array.isArray(theme.matrix)) {
      errors.push(`atlasThemes[${index}] is missing id, tag, body, or matrix.`);
    }
    if (theme?.id && ids.has(theme.id)) errors.push(`atlasThemes duplicates id "${theme.id}".`);
    if (theme?.id) ids.add(theme.id);
  }
}

const allowedScenarioCategories = new Set(["friends", "family", "classroom", "workplace", "respectful"]);
const allowedRegisterNeeds = new Set(["formal", "informal", "casual", "respectful", "polite"]);
const combinedIds = new Set([...expressions, ...slang].map((entry) => entry.id));

if (!Array.isArray(scenarios)) {
  errors.push("scenarios must be an array.");
} else {
  const scenarioIds = new Set();
  const covered = new Set();
  for (const [index, scenario] of scenarios.entries()) {
    const at = `scenarios[${index}]`;
    if (!scenario || typeof scenario !== "object") { errors.push(`${at} must be an object.`); continue; }
    for (const field of ["id", "relationship", "situation", "whyCorrect", "evidenceNote"]) {
      if (typeof scenario[field] !== "string" || !scenario[field].trim()) errors.push(`${at}.${field} must be a non-empty string.`);
    }
    if (scenario.id && scenarioIds.has(scenario.id)) errors.push(`${at} duplicates id "${scenario.id}".`);
    if (scenario.id) scenarioIds.add(scenario.id);
    if (!allowedScenarioCategories.has(scenario.category)) errors.push(`${at}.category must be one of ${[...allowedScenarioCategories].join(", ")}.`);
    if (!allowedRegisterNeeds.has(scenario.registerNeed)) errors.push(`${at}.registerNeed is not a recognised register.`);
    if (scenario.evidenceStatus !== "illustrative") errors.push(`${at}.evidenceStatus must be "illustrative" (scenario framing is not verified research).`);
    if (!combinedIds.has(scenario.correctId)) errors.push(`${at}.correctId "${scenario.correctId}" is not in expressions/slang.`);
    covered.add(scenario.category);
    const distractors = scenario.distractorIds;
    if (!Array.isArray(distractors) || distractors.length !== 3 || new Set(distractors).size !== 3 || distractors.includes(scenario.correctId)) {
      errors.push(`${at}.distractorIds must be 3 distinct ids, none equal to correctId.`);
    } else {
      for (const id of distractors) {
        if (!combinedIds.has(id)) errors.push(`${at}.distractorId "${id}" is not in expressions/slang.`);
        if (typeof scenario.distractorNotes?.[id] !== "string" || !scenario.distractorNotes[id].trim()) {
          errors.push(`${at}.distractorNotes must explain why "${id}" does not fit.`);
        }
      }
    }
  }
  for (const category of allowedScenarioCategories) {
    if (!covered.has(category)) errors.push(`scenarios must cover "${category}".`);
  }
}

// Alternative-expression groups must reference real entries and collectively cover every entry,
// so the Explorer never shows an empty or dangling "alternatives" section.
{
  const groups = alternativesData?.groups;
  if (!Array.isArray(groups) || groups.length === 0) {
    errors.push("alternatives.groups must be a non-empty array.");
  } else {
    const covered = new Set();
    const groupIds = new Set();
    for (const [index, group] of groups.entries()) {
      const at = `alternatives.groups[${index}]`;
      if (!group?.id || !group?.label || !Array.isArray(group.ids)) {
        errors.push(`${at} is missing id, label, or ids.`);
        continue;
      }
      if (groupIds.has(group.id)) errors.push(`${at} duplicates group id "${group.id}".`);
      groupIds.add(group.id);
      if (group.ids.length < 2) errors.push(`${at}.ids must contain at least 2 entries.`);
      const seen = new Set();
      for (const id of group.ids) {
        if (seen.has(id)) errors.push(`${at} duplicates entry id "${id}".`);
        seen.add(id);
        if (!combinedIds.has(id)) errors.push(`${at} references unknown entry id "${id}".`);
        covered.add(id);
      }
    }
    for (const id of combinedIds) {
      if (!covered.has(id)) errors.push(`alternatives must include entry "${id}" in at least one group.`);
    }
  }
}

const allIds = [...expressions, ...slang].map((entry) => entry.id);
if (new Set(allIds).size !== allIds.length) errors.push("Expression and slang IDs must be unique across both datasets.");

if (errors.length) {
  console.error(`Data validation failed (${errors.length} issue${errors.length === 1 ? "" : "s"}):`);
  for (const error of errors) console.error(`- ${error}`);
  process.exitCode = 1;
} else {
  console.log(`Data validation passed: ${expressions.length} expressions, ${slang.length} slang entries, ${atlasThemes.length} atlas themes, ${scenarios.length} scenarios, ${alternativesData.groups.length} alternative groups.`);
}
