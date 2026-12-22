import {
  getPracticeStats,
  recordPracticeResult,
  resetPracticeProgress,
  getSavedEntries,
} from "../js/storage.js";
import { escapeHtml } from "./nav.js";
import { animateDetailReveal } from "../js/animations.js";

function pickDistractors(target, pool, count = 3) {
  const others = pool.filter((e) => e.id !== target.id);
  const shuffled = [...others].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
}

export function renderPracticeView(root, expressions) {
  const allIds = expressions.map((e) => e.id);
  const byId = new Map(expressions.map((e) => [e.id, e]));

  let mode = "reveal"; // 'reveal' | 'situation' | 'mcq' | 'saved'
  let currentIndex = 0;
  let activeItem = null;
  let revealed = false;
  let selectedOptionId = null;
  let sessionAnswered = 0;
  let currentOptions = [];
  let pendingAgainId = null;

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

  function prepareQuestion() {
    revealed = false;
    selectedOptionId = null;
    const deck = getDeck();
    if (deck.length === 0) {
      activeItem = null;
      currentOptions = [];
      pendingAgainId = null;
      return;
    }
    if (pendingAgainId) {
      const againIdx = deck.findIndex((e) => e.id === pendingAgainId);
      if (againIdx >= 0) currentIndex = againIdx;
      pendingAgainId = null;
    }
    const item = deck[currentIndex % deck.length];
    activeItem = item;
    if (mode === "situation" || mode === "mcq") {
      const distractors = pickDistractors(item, expressions, 3);
      currentOptions = [item, ...distractors].sort(() => Math.random() - 0.5);
    } else {
      currentOptions = [];
    }
  }

  function render() {
    const stats = getPracticeStats(allIds);
    const deck = getDeck();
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
            <p class="stat-label">Due for Revision</p>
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
        </section>

        <div class="practice-modes" role="tablist" aria-label="Practice modes">
          <button type="button" role="tab" class="chip" data-mode="reveal" aria-selected="${mode === "reveal"}" aria-pressed="${mode === "reveal"}">
            1. Reveal Meaning &amp; Schedule
          </button>
          <button type="button" role="tab" class="chip" data-mode="situation" aria-selected="${mode === "situation"}" aria-pressed="${mode === "situation"}">
            2. Match to Situation
          </button>
          <button type="button" role="tab" class="chip" data-mode="mcq" aria-selected="${mode === "mcq"}" aria-pressed="${mode === "mcq"}">
            3. Multiple Choice
          </button>
          <button type="button" role="tab" class="chip" data-mode="saved" aria-selected="${mode === "saved"}" aria-pressed="${mode === "saved"}">
            4. Review Saved (${getSavedEntries().length})
          </button>
        </div>

        <section class="practice-stage" aria-label="Practice exercise">
          ${
            !item
              ? `
            <div class="empty-state" style="border:none;padding:1rem 0;max-width:none;">
              <h3>No saved expressions to review yet</h3>
              <p>Save a few expressions in Explore first, or switch to one of the other practice modes above.</p>
              <a href="#explore" class="btn btn-primary" data-nav="explore">Go to Explore</a>
            </div>
          `
              : mode === "reveal" || mode === "saved"
              ? renderRevealMode(item, itemReview)
              : mode === "situation"
              ? renderSituationMode(item)
              : renderMcqMode(item)
          }
        </section>

        <div style="margin-top:1.5rem;display:flex;justify-content:space-between;align-items:center;max-width:760px;flex-wrap:wrap;gap:0.75rem;">
          <p class="subtle" style="font-size:0.85rem;">Session responses: ${sessionAnswered}</p>
          ${
            stats.totalAttempts > 0
              ? `<button type="button" class="btn btn-sm" id="reset-progress-btn">Reset practice history</button>`
              : ""
          }
        </div>
      </div>
    `;

    bindEvents(deck, item);
  }

  function renderRevealMode(item, itemReview) {
    const scheduleInfo = itemReview
      ? `Last interval: ${itemReview.intervalDays}d · Attempts: ${itemReview.attempts}`
      : "Not yet reviewed";

    return `
      <div style="display:flex;justify-content:space-between;align-items:center;gap:0.5rem;flex-wrap:wrap;margin-bottom:0.75rem;">
        <span class="kicker">${mode === "saved" ? "Saved Phrasebook Review" : "Spaced Revision"}</span>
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

  function renderSituationMode(item) {
    const answered = selectedOptionId !== null;
    return `
      <span class="kicker">Match Expression to Situation</span>
      <h2 class="display-title" style="font-size:1.4rem;margin:0.5rem 0 0.75rem;">
        Which expression best fits this communicative intent?
      </h2>
      <p style="font-size:1.05rem;padding:0.9rem 1rem;background:var(--bg-paper);border:1px solid var(--border);">
        ${escapeHtml(item.intent)}
      </p>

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
                <span class="hindi" lang="hi" style="font-weight:600;font-size:1.1rem;">${escapeHtml(opt.hindi)}</span>
                <span class="muted" style="margin-left:0.5rem;font-style:italic;">(${escapeHtml(opt.transliteration)})</span>
              </button>
            `;
          })
          .join("")}
      </div>

      ${
        answered
          ? `
        <div class="practice-reveal-box" id="practice-reveal-box">
          <p><strong>${selectedOptionId === item.id ? "Correct." : "Not quite."}</strong> ${escapeHtml(item.idiomaticEnglish)}</p>
          <p class="muted" style="margin-top:0.35rem;font-size:0.9rem;">${escapeHtml(item.contextualMeaning)}</p>
          <div style="margin-top:0.9rem;">
            <button type="button" class="btn btn-primary btn-sm" id="next-question-btn">Next prompt</button>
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

  function bindEvents() {
    if (root.dataset.bound) return;
    root.dataset.bound = "1";

    root.addEventListener("click", (e) => {
      const modeBtn = e.target.closest("[data-mode]");
      if (modeBtn) {
        mode = modeBtn.getAttribute("data-mode");
        currentIndex = 0;
        prepareQuestion();
        render();
        return;
      }

      if (e.target.matches("#reveal-btn")) {
        revealed = true;
        render();
        const box = root.querySelector("#practice-reveal-box");
        if (box) animateDetailReveal(box);
        return;
      }

      const srsBtn = e.target.closest("[data-srs]");
      if (srsBtn && activeItem) {
        const quality = srsBtn.getAttribute("data-srs");
        const isCorrect = quality !== "again";
        recordPracticeResult(activeItem.id, isCorrect, quality);
        sessionAnswered += 1;
        if (quality === "again") {
          pendingAgainId = activeItem.id;
        } else {
          currentIndex = (currentIndex + 1) % Math.max(1, deck.length);
        }
        prepareQuestion();
        render();
        return;
      }

      const optBtn = e.target.closest("[data-option-id]");
      if (optBtn && activeItem && selectedOptionId === null) {
        selectedOptionId = optBtn.getAttribute("data-option-id");
        const isCorrect = selectedOptionId === activeItem.id;
        recordPracticeResult(activeItem.id, isCorrect);
        sessionAnswered += 1;
        render();
        const box = root.querySelector("#practice-reveal-box");
        if (box) animateDetailReveal(box);
        return;
      }

      if (e.target.matches("#next-question-btn")) {
        currentIndex = (currentIndex + 1) % Math.max(1, deck.length);
        prepareQuestion();
        render();
        return;
      }

      if (e.target.matches("#reset-progress-btn")) {
        resetPracticeProgress();
        sessionAnswered = 0;
        currentIndex = 0;
        prepareQuestion();
        render();
      }
    });
  }

  prepareQuestion();
  render();
}
