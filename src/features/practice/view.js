import {
  getPracticeStats,
  recordPracticeResult,
  resetPracticeProgress,
  getSavedEntries,
  consumePracticeFocus,
} from "../../js/storage.js";
import { escapeHtml } from "../../components/nav.js";
import { animateDetailReveal } from "../../js/animations.js";
import {
  SCENARIO_CATEGORIES,
  buildOptions,
  buildScenarioQueue,
  evaluateScenario,
  filterScenarios,
} from "./scenarioEngine.js";

function shuffle(items) {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function pickDistractors(target, pool, count = 3) {
  const seenMeanings = new Set([String(target.idiomaticEnglish || '').trim().toLowerCase()]);
  const distinct = pool.filter((item) => {
    if (item.id === target.id) return false;
    const meaning = String(item.idiomaticEnglish || '').trim().toLowerCase();
    if (!meaning || seenMeanings.has(meaning)) return false;
    seenMeanings.add(meaning);
    return true;
  });
  return shuffle(distinct).slice(0, count);
}

export function renderPracticeView(root, expressions, scenarios = []) {
  const allIds = expressions.map((e) => e.id);
  const byId = new Map(expressions.map((e) => [e.id, e]));

  // One-shot launch from Explore's detail panel ("Practice this expression").
  const pendingFocus = consumePracticeFocus();
  let focusExpressionId = pendingFocus.expressionId && byId.has(pendingFocus.expressionId) ? pendingFocus.expressionId : null;
  let focusScenarioId = pendingFocus.scenarioId && scenarios.some((s) => s.id === pendingFocus.scenarioId) ? pendingFocus.scenarioId : null;

  let mode = focusScenarioId ? "situation" : "reveal"; // 'reveal' | 'situation' | 'mcq' | 'saved'
  let activeItem = null;
  let revealed = false;
  let selectedOptionId = null;
  let sessionAnswered = 0;
  let currentOptions = [];
  let sessionQueue = [];
  let activeScenario = null;
  let scenarioQueue = [];
  let scenarioCategory = "all";
  let lastFeedback = null;

  function getDeck() {
    if (mode === "saved") {
      const savedIds = getSavedEntries().map((s) => s.id);
      return savedIds.map((id) => byId.get(id)).filter(Boolean);
    }

    const stats = getPracticeStats(allIds);
    const dueSet = new Set(stats.dueIds);
    const due = expressions.filter((e) => dueSet.has(e.id));
    const rest = expressions.filter((e) => !dueSet.has(e.id));
    return [...due, ...rest];
  }

  function prepareScenario() {
    revealed = false;
    selectedOptionId = null;
    lastFeedback = null;
    const pool = filterScenarios(scenarios, scenarioCategory);
    const poolById = new Map(pool.map((s) => [s.id, s]));
    if (pool.length === 0) {
      activeScenario = null;
      activeItem = null;
      currentOptions = [];
      scenarioQueue = [];
      return;
    }
    if (scenarioQueue.length === 0) {
      scenarioQueue = buildScenarioQueue(pool, byId, getPracticeStats(allIds).needingRevisionIds);
      if (focusScenarioId && poolById.has(focusScenarioId)) {
        scenarioQueue = [focusScenarioId, ...scenarioQueue.filter((id) => id !== focusScenarioId)];
      }
      focusScenarioId = null;
    }
    while (scenarioQueue.length && !poolById.has(scenarioQueue[0])) scenarioQueue.shift();
    if (scenarioQueue.length === 0) scenarioQueue = buildScenarioQueue(pool, byId, []);
    activeScenario = poolById.get(scenarioQueue.shift()) || pool[0];
    activeItem = byId.get(activeScenario.correctId) || null;
    currentOptions = buildOptions(activeScenario, byId);
  }

  function focusSituationHeading() {
    root.querySelector("#scenario-question")?.focus();
  }

  function prepareQuestion() {
    if (mode === "situation") {
      prepareScenario();
      return;
    }
    revealed = false;
    selectedOptionId = null;
    const deck = getDeck();
    if (deck.length === 0) {
      activeItem = null;
      currentOptions = [];
      sessionQueue = [];
      return;
    }
    if (sessionQueue.length === 0) sessionQueue = deck.map((entry) => entry.id);
    if (focusExpressionId) {
      sessionQueue = [focusExpressionId, ...sessionQueue.filter((id) => id !== focusExpressionId)];
      focusExpressionId = null;
    }
    const nextId = sessionQueue.shift();
    const item = byId.get(nextId) || deck[0];
    activeItem = item;
    if (mode === "situation" || mode === "mcq") {
      const distractors = pickDistractors(item, expressions, 3);
      currentOptions = shuffle([item, ...distractors]);
    } else {
      currentOptions = [];
    }
  }

  function render() {
    const stats = getPracticeStats(allIds);
    const item = activeItem;
    const itemReview = item ? stats.reviews[item.id] : null;

    root.innerHTML = `
      <div class="container">
        <header class="page-header" data-gsap="reveal">
          <p class="kicker">Active Recall &amp; Spaced Revision</p>
          <h1 class="display-title page-title">Practice</h1>
          <p class="page-lead">
            Test your grasp of tone, social register, and communicative intent. Progress is tracked strictly from your actual practice attempts.
          </p>
        </header>

        <section class="practice-stats-bar" aria-label="Your practice progress">
          <div class="stat-box">
            <p class="stat-label">Expressions Reviewed</p>
            <p class="stat-value">${stats.reviewedCount} / ${expressions.length}</p>
          </div>
          <div class="stat-box">
            <p class="stat-label">Due / New</p>
            <p class="stat-value">${stats.dueIds.length}</p>
          </div>
          <div class="stat-box">
            <p class="stat-label">Total Attempts</p>
            <p class="stat-value">${stats.totalAttempts}</p>
          </div>
          <div class="stat-box">
            <p class="stat-label">Accuracy</p>
            <p class="stat-value">${stats.accuracy === null ? "—" : `${stats.accuracy}%`}</p>
          </div>
          <div class="stat-box">
            <p class="stat-label">Need revision</p>
            <p class="stat-value">${stats.needingRevisionIds.length}</p>
          </div>
        </section>

        <div class="practice-modes" role="group" aria-label="Practice modes">
          <button type="button" class="chip" data-mode="reveal" aria-pressed="${mode === "reveal"}">
            1. Reveal Meaning &amp; Schedule
          </button>
          <button type="button" class="chip" data-mode="situation" aria-pressed="${mode === "situation"}">
            2. Situation Practice
          </button>
          <button type="button" class="chip" data-mode="mcq" aria-pressed="${mode === "mcq"}">
            3. Multiple Choice
          </button>
          <button type="button" class="chip" data-mode="saved" aria-pressed="${mode === "saved"}">
            4. Review Saved (${getSavedEntries().length})
          </button>
        </div>

        <section class="practice-stage" aria-label="Practice exercise">
          ${
            mode === "situation"
              ? renderSituationMode()
              : !item
              ? `
            <div class="empty-state" style="border:none;padding:1rem 0;max-width:none;">
              <h3>No saved expressions to review yet</h3>
              <p>Save a few expressions in Explore first, or switch to one of the other practice modes above.</p>
              <a href="#explore" class="btn btn-primary" data-nav="explore">Go to Explore</a>
            </div>
          `
              : mode === "reveal" || mode === "saved"
              ? renderRevealMode(item, itemReview)
              : renderMcqMode(item)
          }
        </section>

        <div style="margin-top:1.5rem;display:flex;justify-content:space-between;align-items:center;max-width:760px;flex-wrap:wrap;gap:0.75rem;">
          <p class="subtle" style="font-size:0.85rem;">Session responses: ${sessionAnswered} · ${stats.incorrectIds.length} expression${stats.incorrectIds.length === 1 ? "" : "s"} missed at least once</p>
          ${
            stats.totalAttempts > 0
              ? `<button type="button" class="btn btn-sm" id="reset-progress-btn">Reset practice history</button>`
              : ""
          }
        </div>
      </div>
    `;

    bindEvents(item);
  }

  function renderRevealMode(item, itemReview) {
    const scheduleInfo = itemReview
      ? `Last interval: ${itemReview.intervalDays}d · Attempts: ${itemReview.attempts}`
      : "Not yet reviewed";

    return `
      <div style="display:flex;justify-content:space-between;align-items:center;gap:0.5rem;flex-wrap:wrap;margin-bottom:0.75rem;">
        <span class="kicker">${mode === "saved" ? "Saved Collection Review" : "Spaced Revision"}</span>
        <span class="subtle" style="font-size:0.8rem;">${escapeHtml(scheduleInfo)}</span>
      </div>

      <p class="hindi" lang="hi" style="font-size:2rem;font-weight:600;">${escapeHtml(item.hindi)}</p>
      <p style="font-style:italic;color:var(--accent);margin-bottom:0.85rem;">${escapeHtml(item.transliteration)}</p>
      <p class="muted"><strong>Register:</strong> ${escapeHtml(item.register)} · <strong>Category:</strong> ${escapeHtml(item.category)}</p>

      ${
        !revealed
          ? `
        <div style="margin-top:1.25rem;">
          <button type="button" class="btn btn-primary" id="reveal-btn">Reveal contextual meaning</button>
        </div>
      `
          : `
        <div class="practice-reveal-box" id="practice-reveal-box">
          <p><strong>Conversational meaning:</strong> ${escapeHtml(item.idiomaticEnglish)}</p>
          <p style="margin-top:0.35rem;"><strong>Literally:</strong> ${escapeHtml(item.literalEnglish)}</p>
          <p style="margin-top:0.5rem;">${escapeHtml(item.contextualMeaning)}</p>
          <p class="muted" style="margin-top:0.4rem;font-size:0.9rem;"><strong>Tone:</strong> ${escapeHtml(item.tone)}</p>

          <p class="detail-section-title" style="margin-top:1rem;">How well did you know this?</p>
          <div class="srs-buttons">
            <button type="button" class="btn btn-sm" data-srs="again">Again (review soon)</button>
            <button type="button" class="btn btn-sm btn-sage" data-srs="good">Good (next interval)</button>
            <button type="button" class="btn btn-sm btn-primary" data-srs="easy">Easy (longer interval)</button>
          </div>
        </div>
      `
      }
    `;
  }

  function renderSituationMode() {
    const scenario = activeScenario;
    const stats = getPracticeStats(allIds);
    const answered = selectedOptionId !== null && Boolean(lastFeedback);
    const categoryChips = SCENARIO_CATEGORIES.map(
      ([value, label]) => `
      <button type="button" class="chip" data-scenario-category="${escapeHtml(value)}" aria-pressed="${scenarioCategory === value}">${escapeHtml(label)}</button>`
    ).join("");
    if (!scenario) {
      return `
      <span class="kicker">Situation Practice</span>
      <h2 id="scenario-question" tabindex="-1" class="display-title" style="font-size:1.4rem;margin:0.5rem 0 0.75rem;">No scenario available here yet</h2>
      <p class="muted">This part of the set has no illustrative scenario built from the entries’ guidance. Rather than invent evidence, LOKVANI leaves it empty — try another situation above, or use Reveal / Multiple Choice for these expressions.</p>
      <div class="filter-bar" style="margin-top:1rem;" role="group" aria-label="Situation category">${categoryChips}</div>
    `;
    }
    const correct = byId.get(scenario.correctId);
    const accuracyText = stats.contextualAccuracy === null ? "" : ` (${stats.contextualAccuracy}%)`;
    return `
      <span class="kicker">Situation Practice · ${escapeHtml(scenario.categoryLabel)}</span>
      <h2 id="scenario-question" tabindex="-1" class="display-title" style="font-size:1.4rem;margin:0.5rem 0 0.75rem;">Which expression fits best here?</h2>
      <p class="muted" style="font-size:0.9rem;"><strong>Who:</strong> ${escapeHtml(scenario.relationship)} · <strong>Register needed:</strong> ${escapeHtml(scenario.registerNeed)}</p>
      <p style="font-size:1.05rem;padding:0.9rem 1rem;background:var(--bg-paper);border:1px solid var(--border);margin-top:0.6rem;">${escapeHtml(scenario.situation)}</p>
      <p class="subtle" style="font-size:0.82rem;margin-top:0.5rem;">Contextual practice so far: ${stats.contextualAttempts} attempted · ${stats.contextualCorrect} appropriate${accuracyText} · ${stats.needingRevisionIds.length} need revision</p>
      <div class="filter-bar" style="margin-top:0.9rem;" role="group" aria-label="Situation category">${categoryChips}</div>

      <div class="practice-options" role="group" aria-label="Choose the expression that fits this situation">
        ${currentOptions
          .map((opt) => {
            let cls = "option-btn";
            let suffix = "";
            if (answered) {
              if (opt.id === scenario.correctId) {
                cls += " is-correct";
                suffix = " — appropriate";
              } else if (opt.id === selectedOptionId) {
                cls += " is-wrong";
                suffix = " — chosen, not appropriate here";
              }
            }
            return `
              <button type="button" class="${cls}" data-scenario-option-id="${escapeHtml(opt.id)}" ${answered ? "disabled" : ""}>
                <span class="hindi" lang="hi" style="font-weight:600;font-size:1.1rem;">${escapeHtml(opt.hindi)}</span>
                <span class="muted" style="margin-left:0.5rem;font-style:italic;">(${escapeHtml(opt.transliteration)})</span>${escapeHtml(suffix)}
              </button>`;
          })
          .join("")}
      </div>

      ${
        answered
          ? `
        <div class="practice-reveal-box" id="practice-reveal-box" aria-live="polite">
          <h3 tabindex="-1" id="scenario-feedback" style="font-size:1rem;margin-bottom:0.4rem;">${escapeHtml(lastFeedback.headline)}</h3>
          <p>${escapeHtml(lastFeedback.why)}</p>
          <p class="muted" style="margin-top:0.45rem;">${escapeHtml(lastFeedback.comparison)}</p>
          <p style="margin-top:0.45rem;"><strong>Best fit:</strong> <span class="hindi" lang="hi">${escapeHtml(correct.hindi)}</span> <span class="muted" style="font-style:italic;">(${escapeHtml(correct.transliteration)})</span> — ${escapeHtml(lastFeedback.correctMeaning)}</p>
          <p class="muted" style="margin-top:0.35rem;font-size:0.9rem;"><strong>Watch out:</strong> ${escapeHtml(lastFeedback.watchOut)}</p>
          ${lastFeedback.needsRevision ? `<p style="margin-top:0.45rem;font-size:0.9rem;">This will return in Situation Practice for revision after the remaining scenarios, and is due again in your spaced review.</p>` : ""}
          <p class="subtle" style="margin-top:0.4rem;font-size:0.8rem;">Scenario is illustrative, built from the linked entries’ guidance (linked entry evidence: ${escapeHtml(lastFeedback.evidenceStatus)}). See <a href="#explore">Explore</a> for the full entry.</p>
          <div style="margin-top:0.9rem;">
            <button type="button" class="btn btn-primary btn-sm" id="next-question-btn">Continue</button>
          </div>
        </div>
      `
          : ""
      }
    `;
  }

  function renderMcqMode(item) {
    const answered = selectedOptionId !== null;
    return `
      <span class="kicker">Contextual Meaning Check</span>
      <h2 class="display-title" style="font-size:1.4rem;margin:0.5rem 0 0.5rem;">
        What does <span class="hindi" lang="hi">${escapeHtml(item.hindi)}</span> (${escapeHtml(item.transliteration)}) convey in conversation?
      </h2>
      <p class="muted">Literally: “${escapeHtml(item.literalEnglish)}”</p>

      <div class="practice-options">
        ${currentOptions
          .map((opt) => {
            let cls = "option-btn";
            if (answered) {
              if (opt.id === item.id) cls += " is-correct";
              else if (opt.id === selectedOptionId) cls += " is-wrong";
            }
            return `
              <button
                type="button"
                class="${cls}"
                data-option-id="${escapeHtml(opt.id)}"
                ${answered ? "disabled" : ""}
              >
                <strong>${escapeHtml(opt.idiomaticEnglish)}</strong>
                <span class="muted" style="display:block;font-size:0.85rem;margin-top:0.2rem;">${escapeHtml(opt.intent)}</span>
              </button>
            `;
          })
          .join("")}
      </div>

      ${
        answered
          ? `
        <div class="practice-reveal-box" id="practice-reveal-box">
          <p><strong>${selectedOptionId === item.id ? "Correct." : "Review:"}</strong> ${escapeHtml(item.contextualMeaning)}</p>
          <div style="margin-top:0.9rem;">
            <button type="button" class="btn btn-primary btn-sm" id="next-question-btn">Next question</button>
          </div>
        </div>
      `
          : ""
      }
    `;
  }

  function bindEvents(item) {
    root.querySelectorAll("[data-mode]").forEach((btn) => {
      btn.addEventListener("click", () => {
        mode = btn.getAttribute("data-mode");
        sessionQueue = [];
        scenarioQueue = [];
        prepareQuestion();
        render();
        if (mode === "situation") focusSituationHeading();
      });
    });

    root.querySelector("#reveal-btn")?.addEventListener("click", () => {
      revealed = true;
      render();
      const box = root.querySelector("#practice-reveal-box");
      if (box) animateDetailReveal(box);
    });

    root.querySelectorAll("[data-srs]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (!item) return;
        const quality = btn.getAttribute("data-srs");
        recordPracticeResult(item.id, quality !== "again", quality);
        sessionAnswered += 1;
        if (quality === "again") sessionQueue.push(item.id);
        prepareQuestion();
        render();
      });
    });

    root.querySelectorAll("[data-option-id]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (!item || selectedOptionId !== null) return;
        selectedOptionId = btn.getAttribute("data-option-id");
        const isCorrect = selectedOptionId === item.id;
        recordPracticeResult(item.id, isCorrect);
        sessionAnswered += 1;
        if (!isCorrect) sessionQueue.push(item.id);
        render();
        const box = root.querySelector("#practice-reveal-box");
        if (box) animateDetailReveal(box);
      });
    });

    root.querySelectorAll("[data-scenario-category]").forEach((btn) => {
      btn.addEventListener("click", () => {
        scenarioCategory = btn.getAttribute("data-scenario-category");
        scenarioQueue = [];
        prepareQuestion();
        render();
        focusSituationHeading();
      });
    });

    root.querySelectorAll("[data-scenario-option-id]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (!activeScenario || selectedOptionId !== null) return;
        selectedOptionId = btn.getAttribute("data-scenario-option-id");
        lastFeedback = evaluateScenario(activeScenario, selectedOptionId, byId);
        recordPracticeResult(activeScenario.correctId, lastFeedback.isCorrect, null, { contextual: true });
        sessionAnswered += 1;
        if (lastFeedback.needsRevision) scenarioQueue.push(activeScenario.id);
        render();
        const box = root.querySelector("#practice-reveal-box");
        if (box) animateDetailReveal(box);
        root.querySelector("#scenario-feedback")?.focus({ preventScroll: true });
      });
    });

    root.querySelector("#next-question-btn")?.addEventListener("click", () => {
      prepareQuestion();
      render();
      if (mode === "situation") focusSituationHeading();
    });

    root.querySelector("#reset-progress-btn")?.addEventListener("click", () => {
      resetPracticeProgress();
      sessionAnswered = 0;
      sessionQueue = [];
      scenarioQueue = [];
      prepareQuestion();
      render();
      if (mode === "situation") focusSituationHeading();
    });
  }

  prepareQuestion();
  render();
}
