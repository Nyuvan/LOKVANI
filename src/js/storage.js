const STORAGE_KEY = "lokvani_state_v1";

const DEFAULT_STATE = {
  saved: {}, // { [expressionId]: { savedAt: number, note: string } }
  history: [], // string[] of recently explored expression IDs (most recent first, capped)
  exploredIds: [], // string[] every expression ever explored (uncapped set, for learning stats)
  practice: {
    reviews: {}, // { [expressionId]: { intervalDays, ease, nextDueAt, lastReviewedAt, attempts, correctCount, lastWasCorrect } }
    totalAttempts: 0,
    totalCorrect: 0,
    contextualAttempts: 0,
    contextualCorrect: 0,
    activity: [], // { at, expressionId, correct } — recent practice outcomes, capped; absent on legacy state
  },
  preferences: {
    lastView: "explore",
    practiceFocusExpressionId: null,
    practiceFocusScenarioId: null,
    exploreFocusId: null,
  },
};

const ACTIVITY_LIMIT = 365;

function normalizeActivity(raw) {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((e) => e && typeof e.at === "number" && typeof e.expressionId === "string")
    .map((e) => ({ at: e.at, expressionId: e.expressionId, correct: Boolean(e.correct) }))
    .slice(-ACTIVITY_LIMIT);
}

function readState() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(DEFAULT_STATE);
    const parsed = JSON.parse(raw);
    const history = Array.isArray(parsed.history) ? parsed.history.filter((id) => typeof id === "string") : [];
    return {
      saved: parsed.saved && typeof parsed.saved === "object" ? parsed.saved : {},
      history,
      // Legacy state has no exploredIds; seed it from the capped history rather than claiming zero.
      exploredIds: Array.isArray(parsed.exploredIds)
        ? [...new Set(parsed.exploredIds.filter((id) => typeof id === "string"))]
        : [...history],
      practice: {
        reviews:
          parsed.practice?.reviews && typeof parsed.practice.reviews === "object"
            ? parsed.practice.reviews
            : {},
        totalAttempts: Number(parsed.practice?.totalAttempts) || 0,
        totalCorrect: Number(parsed.practice?.totalCorrect) || 0,
        contextualAttempts: Number(parsed.practice?.contextualAttempts) || 0,
        contextualCorrect: Number(parsed.practice?.contextualCorrect) || 0,
        activity: normalizeActivity(parsed.practice?.activity),
      },
      preferences: {
        lastView: parsed.preferences?.lastView || "explore",
        practiceFocusExpressionId: typeof parsed.preferences?.practiceFocusExpressionId === "string" ? parsed.preferences.practiceFocusExpressionId : null,
        practiceFocusScenarioId: typeof parsed.preferences?.practiceFocusScenarioId === "string" ? parsed.preferences.practiceFocusScenarioId : null,
        exploreFocusId: typeof parsed.preferences?.exploreFocusId === "string" ? parsed.preferences.exploreFocusId : null,
      },
    };
  } catch {
    return structuredClone(DEFAULT_STATE);
  }
}

function writeState(state) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota or private-mode errors gracefully
  }
}

export function isSaved(id) {
  const state = readState();
  return Boolean(state.saved[id]);
}

export function getSavedEntries() {
  const state = readState();
  return Object.entries(state.saved)
    .map(([id, data]) => ({
      id,
      savedAt: data.savedAt || 0,
      note: data.note || "",
    }))
    .sort((a, b) => b.savedAt - a.savedAt);
}

export function getSavedNote(id) {
  const state = readState();
  return state.saved[id]?.note || "";
}

export function toggleSave(id) {
  const state = readState();
  if (state.saved[id]) {
    delete state.saved[id];
    writeState(state);
    return false;
  }
  state.saved[id] = {
    savedAt: Date.now(),
    note: "",
  };
  writeState(state);
  return true;
}

export function updateNote(id, note) {
  const state = readState();
  if (!state.saved[id]) {
    state.saved[id] = {
      savedAt: Date.now(),
      note: String(note || ""),
    };
  } else {
    state.saved[id].note = String(note || "");
  }
  writeState(state);
}

export function recordExplored(id) {
  if (!id) return;
  const state = readState();
  state.history = [id, ...state.history.filter((item) => item !== id)].slice(0, 12);
  if (!state.exploredIds.includes(id)) state.exploredIds = [...state.exploredIds, id];
  writeState(state);
}

export function getExploredHistory() {
  return readState().history;
}

export function clearExploredHistory() {
  const state = readState();
  state.history = [];
  state.exploredIds = [];
  writeState(state);
}

/**
 * Spaced revision scheduling (simplified SM-2-inspired)
 * quality: 'again' | 'good' | 'easy'
 */
export function recordPracticeResult(id, isCorrect, quality = null, { contextual = false } = {}) {
  const state = readState();
  const prev = state.practice.reviews[id] || {
    intervalDays: 0,
    ease: 2.5,
    nextDueAt: 0,
    lastReviewedAt: 0,
    attempts: 0,
    correctCount: 0,
  };

  const mode = quality || (isCorrect ? "good" : "again");
  let nextInterval = 1;
  let nextEase = prev.ease;

  if (mode === "again") {
    nextInterval = 0; // Due again immediately / same session
    nextEase = Math.max(1.3, prev.ease - 0.2);
  } else if (mode === "good") {
    nextInterval = prev.intervalDays === 0 ? 1 : Math.round(prev.intervalDays * prev.ease);
  } else if (mode === "easy") {
    nextInterval = prev.intervalDays === 0 ? 3 : Math.round(prev.intervalDays * (prev.ease + 0.3));
    nextEase = Math.min(3.0, prev.ease + 0.15);
  }

  const now = Date.now();
  const dayMs = 24 * 60 * 60 * 1000;

  state.practice.reviews[id] = {
    intervalDays: nextInterval,
    ease: Number(nextEase.toFixed(2)),
    nextDueAt: now + nextInterval * dayMs,
    lastReviewedAt: now,
    attempts: prev.attempts + 1,
    correctCount: prev.correctCount + (isCorrect ? 1 : 0),
    lastWasCorrect: Boolean(isCorrect),
  };

  state.practice.totalAttempts += 1;
  if (isCorrect) {
    state.practice.totalCorrect += 1;
  }
  if (contextual) {
    state.practice.contextualAttempts += 1;
    if (isCorrect) state.practice.contextualCorrect += 1;
  }
  state.practice.activity = [
    ...normalizeActivity(state.practice.activity),
    { at: now, expressionId: id, correct: Boolean(isCorrect) },
  ].slice(-ACTIVITY_LIMIT);

  writeState(state);
  return state.practice.reviews[id];
}

export function getPracticeStats(allIds = []) {
  const state = readState();
  const reviews = state.practice.reviews;
  const now = Date.now();

  const reviewedIds = Object.keys(reviews);
  const dueIds = allIds.filter((id) => {
    const rev = reviews[id];
    return !rev || rev.nextDueAt <= now;
  });

  return {
    reviewedCount: reviewedIds.length,
    totalAttempts: state.practice.totalAttempts,
    totalCorrect: state.practice.totalCorrect,
    accuracy:
      state.practice.totalAttempts > 0
        ? Math.round((state.practice.totalCorrect / state.practice.totalAttempts) * 100)
        : null,
    dueIds,
    reviews,
    contextualAttempts: state.practice.contextualAttempts || 0,
    contextualCorrect: state.practice.contextualCorrect || 0,
    contextualAccuracy:
      state.practice.contextualAttempts > 0
        ? Math.round((state.practice.contextualCorrect / state.practice.contextualAttempts) * 100)
        : null,
    // Ever missed (attempts > correct) vs. currently needs revision (last answer wrong).
    // Old records without lastWasCorrect simply are not flagged until their next attempt.
    incorrectIds: reviewedIds.filter((id) => (reviews[id].attempts || 0) > (reviews[id].correctCount || 0)),
    needingRevisionIds: reviewedIds.filter((id) => reviews[id].lastWasCorrect === false),
  };
}

export function resetPracticeProgress() {
  const state = readState();
  state.practice = {
    reviews: {},
    totalAttempts: 0,
    totalCorrect: 0,
    contextualAttempts: 0,
    contextualCorrect: 0,
    activity: [],
  };
  writeState(state);
}

// Snapshot for the Learning Hub: existing practice stats plus explored/saved/activity.
// Derived groupings (remembered, mastered, due priority, …) live in the learn feature.
export function getLearningData(allIds = []) {
  const state = readState();
  return {
    ...getPracticeStats(allIds),
    exploredIds: [...state.exploredIds],
    savedCount: Object.keys(state.saved).length,
    activity: normalizeActivity(state.practice.activity),
  };
}

export function setLastView(view) {
  const state = readState();
  state.preferences.lastView = view;
  writeState(state);
}

export function getLastView() {
  return readState().preferences.lastView || "explore";
}

// One-shot launch target from Explore ("Practice this expression"): consumed
// and cleared by the practice view on its first render, never persisted beyond that.
export function setPracticeFocus({ expressionId = null, scenarioId = null } = {}) {
  const state = readState();
  state.preferences.practiceFocusExpressionId = expressionId || null;
  state.preferences.practiceFocusScenarioId = scenarioId || null;
  writeState(state);
}

export function consumePracticeFocus() {
  const state = readState();
  const focus = {
    expressionId: state.preferences.practiceFocusExpressionId || null,
    scenarioId: state.preferences.practiceFocusScenarioId || null,
  };
  if (focus.expressionId || focus.scenarioId) {
    state.preferences.practiceFocusExpressionId = null;
    state.preferences.practiceFocusScenarioId = null;
    writeState(state);
  }
  return focus;
}

// One-shot launch target into Explore's inspector (e.g. from a Learning Hub pathway).
export function setExploreFocus(id) {
  const state = readState();
  state.preferences.exploreFocusId = id || null;
  writeState(state);
}

export function consumeExploreFocus() {
  const state = readState();
  const id = state.preferences.exploreFocusId || null;
  if (id) {
    state.preferences.exploreFocusId = null;
    writeState(state);
  }
  return id;
}
