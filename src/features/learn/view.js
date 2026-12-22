import {
  getLearningData,
  recordPracticeResult,
  setExploreFocus,
  setPracticeFocus,
} from "../../js/storage.js";
import { escapeHtml } from "../../components/nav.js";
import { animateDetailReveal } from "../../js/animations.js";
import { shuffleWith } from "../practice/scenarioEngine.js";
import {
  buildDailySession,
  buildPathways,
  describeReason,
  deriveLearningStats,
  evaluateSessionAnswer,
  pathwayProgress,
  summarizeSession,
} from "./learningEngine.js";

export function renderLearnView(root, expressions, scenarios = []) {
  const byId = new Map(expressions.map((e) => [e.id, e]));
  const allIds = expressions.map((e) => e.id);

  let session = null; // { items, index, answers, answeredId, feedback }

  function snapshot() {
    const data = getLearningData(allIds);
    return { data, stats: deriveLearningStats(data, byId) };
  }

  function exprLine(id) {
    const e = byId.get(id);
    if (!e) return "";
    return `<span class="hindi" lang="hi" style="font-weight:600;">${escapeHtml(e.hindi)}</span> <span class="muted" style="font-style:italic;">(${escapeHtml(e.transliteration)})</span> — <span class="muted">${escapeHtml(e.idiomaticEnglish)}</span>`;
  }

  function pathwaySection() {
    const { data } = snapshot();
    const pathways = buildPathways(expressions, scenarios);
    if (!pathways.length) return "";
    return `
      <section class="detail-section learn-section" aria-labelledby="learn-pathways-title">
        <h2 id="learn-pathways-title" class="display-title learn-section-title">Learning pathways</h2>
        <p class="muted" style="max-width:62ch;">Small sets built from the expressions and scenarios already in LOKVANI. Open any expression to study it in the Explorer.</p>
        ${pathways
          .map((p) => {
            const progress = pathwayProgress(p, data.reviews);
            return `
          <div class="learn-pathway">
            <div class="learn-row-head">
              <h3>${escapeHtml(p.label)}</h3>
              <span class="subtle" style="font-size:0.85rem;">${progress.attempted} of ${progress.total} attempted${progress.mastered ? ` · ${progress.mastered} mastered` : ""}</span>
            </div>
            <p class="muted" style="font-size:0.9rem;">${escapeHtml(p.blurb)}</p>
            <div class="learn-chips" role="group" aria-label="${escapeHtml(p.label)} expressions">
              ${p.expressionIds
                .map((id) => {
                  const e = byId.get(id);
                  return `<button type="button" class="chip" data-explore-id="${escapeHtml(id)}"><span class="hindi" lang="hi">${escapeHtml(e.hindi)}</span> ${escapeHtml(e.transliteration)}</button>`;
                })
                .join("")}
            </div>
          </div>`;
          })
          .join("")}
      </section>`;
  }

  function renderSessionStage() {
    const item = session.items[session.index];
    const answered = session.answeredId !== null;
    const total = session.items.length;
    const expr = byId.get(item.expressionId);
    const isScenario = item.kind === "scenario";
    const options = isScenario
      ? item.scenarioOptions
      : item.challenge.options;

    const prompt = isScenario
      ? `
        <p class="muted" style="font-size:0.9rem;"><strong>Who:</strong> ${escapeHtml(item.scenario.relationship)} · <strong>Register needed:</strong> ${escapeHtml(item.scenario.registerNeed)}</p>
        <p style="font-size:1rem;padding:0.85rem 1rem;background:var(--bg-paper);border:1px solid var(--border);margin-top:0.55rem;">${escapeHtml(item.scenario.situation)}</p>
        <p style="margin-top:0.6rem;"><strong>Which expression fits best?</strong></p>`
      : `<p style="font-size:1rem;">Which description matches when <span class="hindi" lang="hi" style="font-weight:600;">${escapeHtml(expr.hindi)}</span> (${escapeHtml(expr.transliteration)}) is used appropriately?</p>`;

    return `
      <span class="kicker">Today's session · Question ${session.index + 1} of ${total} · ${isScenario ? "Situation Practice" : "Contextual recall"}</span>
      <h2 id="learn-session-question" tabindex="-1" class="display-title" style="font-size:1.35rem;margin:0.5rem 0 0.75rem;">${isScenario ? "Pick the fitting expression" : "Pick the fitting description"}</h2>
      ${prompt}
      <div class="practice-options" role="group" aria-label="Session answer options">
        ${options
          .map((opt) => {
            let cls = "option-btn";
            let suffix = "";
            if (answered) {
              if (opt.id === item.expressionId) {
                cls += " is-correct";
                suffix = " — appropriate";
              } else if (opt.id === session.answeredId) {
                cls += " is-wrong";
                suffix = " — your choice";
              }
            }
            const body = isScenario
              ? `<span class="hindi" lang="hi" style="font-weight:600;">${escapeHtml(opt.hindi)}</span> <span class="muted" style="font-style:italic;">(${escapeHtml(opt.transliteration)})</span>`
              : escapeHtml(opt.whenToUse);
            return `<button type="button" class="${cls}" data-session-option-id="${escapeHtml(opt.id)}" ${answered ? "disabled" : ""}>${body}${escapeHtml(suffix)}</button>`;
          })
          .join("")}
      </div>
      ${
        answered && session.feedback
          ? `
        <div class="practice-reveal-box" aria-live="polite">
          <h3 tabindex="-1" id="learn-feedback" style="font-size:1rem;margin-bottom:0.35rem;">${escapeHtml(session.feedback.headline)}</h3>
          <p style="font-size:0.93rem;">${escapeHtml(session.feedback.why)}</p>
          ${session.feedback.comparison ? `<p class="muted" style="font-size:0.9rem;margin-top:0.35rem;">${escapeHtml(session.feedback.comparison)}</p>` : ""}
          <p class="muted" style="font-size:0.9rem;margin-top:0.35rem;"><strong>Watch out:</strong> ${escapeHtml(session.feedback.watchOut)}</p>
          <div style="margin-top:0.85rem;">
            <button type="button" class="btn btn-primary btn-sm" id="learn-next-btn">${session.index + 1 >= total ? "See session summary" : "Next question"}</button>
          </div>
        </div>`
          : ""
      }`;
  }

  function renderSessionSummary() {
    const summary = summarizeSession(session.answers);
    return `
      <span class="kicker">Session complete</span>
      <h2 id="learn-session-question" tabindex="-1" class="display-title" style="font-size:1.4rem;margin:0.5rem 0 0.6rem;">Today's session done</h2>
      <p style="font-size:1.05rem;">${summary.correct} of ${summary.total} appropriate${summary.accuracy === null ? "" : ` (${summary.accuracy}%)`}. Answers are saved to your spaced review ${summary.missedIds.length ? "— the missed ones below will return for revision" : "— nothing missed this time"}.</p>
      ${
        summary.missedIds.length
          ? `
        <h3 class="detail-section-title" style="margin-top:1rem;">Worth another look</h3>
        <ul class="learn-row-list">
          ${summary.missedIds
            .map(
              (id) => `
            <li class="learn-row">
              <span>${exprLine(id)}</span>
              <span class="learn-row-actions">
                <button type="button" class="btn btn-sm" data-practice-id="${escapeHtml(id)}">Review in Practice</button>
                <button type="button" class="btn btn-sm" data-explore-id="${escapeHtml(id)}">Inspect</button>
              </span>
            </li>`
            )
            .join("")}
        </ul>`
          : ""
      }
      <div style="margin-top:1rem;display:flex;gap:0.6rem;flex-wrap:wrap;">
        <button type="button" class="btn btn-primary btn-sm" id="learn-done-btn">Back to overview</button>
        <a href="#practice" class="btn btn-sm" data-nav="practice">Open Practice</a>
      </div>`;
  }

  function render() {
    const { data, stats } = snapshot();
    root.innerHTML = `
      <div class="container learn-page">
        <header class="page-header" data-gsap="reveal">
          <p class="kicker">Your progress &amp; next review</p>
          <h1 class="display-title page-title">Learning Hub</h1>
          <p class="page-lead">An honest picture of what you've explored, what needs revision next, and one short session built from what's due today.</p>
        </header>

        ${
          session?.done
            ? `<section class="practice-stage learn-stage" aria-label="Session summary">${renderSessionSummary()}</section>`
            : session
              ? `<section class="practice-stage learn-stage" aria-label="Today's learning session">${renderSessionStage()}</section>`
              : !stats.hasHistory
                ? `
            <section class="empty-state learn-empty" data-gsap="reveal">
              <p class="kicker">Start here</p>
              <h2 class="display-title" style="font-size:1.5rem;margin:0.5rem 0 0.6rem;">Nothing recorded yet</h2>
              <p class="muted">Explore a few expressions or try a short practice round — your attempts, due reviews and progress will appear here. Nothing is tracked until you actually practise.</p>
              <div style="display:flex;gap:0.6rem;flex-wrap:wrap;margin-top:0.5rem;">
                <a href="#explore" class="btn btn-primary" data-nav="explore">Explore expressions</a>
                <a href="#practice" class="btn" data-nav="practice">Try Practice</a>
              </div>
            </section>`
                : `
            <section class="practice-stats-bar" aria-label="Your learning overview">
              <div class="stat-box"><p class="stat-label">Explored</p><p class="stat-value">${stats.exploredCount} <span class="stat-sub">/ ${stats.totalExpressions}</span></p></div>
              <div class="stat-box"><p class="stat-label">Saved</p><p class="stat-value">${stats.savedCount}</p></div>
              <div class="stat-box"><p class="stat-label">Review attempts</p><p class="stat-value">${data.totalAttempts}</p></div>
              <div class="stat-box"><p class="stat-label">Recall accuracy</p><p class="stat-value">${stats.accuracy === null ? "—" : `${stats.accuracy}%`}</p></div>
              <div class="stat-box"><p class="stat-label">Due for revision</p><p class="stat-value">${stats.dueIds.length}</p></div>
              <div class="stat-box"><p class="stat-label">Remembered · Mastered</p><p class="stat-value">${stats.rememberedIds.length} · ${stats.masteredIds.length}</p></div>
            </section>

            <section class="practice-stage learn-stage learn-today" aria-label="Today's session">
              <span class="kicker">Today</span>
              <h2 class="display-title" style="font-size:1.4rem;margin:0.45rem 0 0.5rem;">${stats.dueIds.length ? `${stats.dueIds.length} expression${stats.dueIds.length === 1 ? "" : "s"} due for revision` : "Nothing overdue right now"}</h2>
              <p class="muted" style="max-width:58ch;">${
                stats.dueIds.length
                  ? "A short session drawn from what's due — contextual recall plus Situation Practice where it fits, about five questions."
                  : "A short session introducing expressions you haven't reviewed yet, about five questions."
              }</p>
              <button type="button" class="btn btn-primary" id="learn-start-btn" style="margin-top:0.8rem;">Start today's session</button>
              ${
                stats.dueIds.length
                  ? `<a href="#practice" class="btn" data-nav="practice" style="margin-top:0.8rem;">Or open full Practice</a>`
                  : ""
              }
            </section>

            <section class="detail-section learn-section" aria-labelledby="learn-review-title">
              <h2 id="learn-review-title" class="display-title learn-section-title">Due next, in priority order</h2>
              ${
                stats.dueIds.length
                  ? `
                <ul class="learn-row-list">
                  ${stats.dueIds
                    .slice(0, 5)
                    .map(
                      (id) => `
                    <li class="learn-row">
                      <span>${exprLine(id)}<br><span class="subtle" style="font-size:0.85rem;">${escapeHtml(describeReason(data.reviews[id]))}</span></span>
                      <span class="learn-row-actions">
                        <button type="button" class="btn btn-sm btn-primary" data-practice-id="${escapeHtml(id)}">Review</button>
                        <button type="button" class="btn btn-sm" data-explore-id="${escapeHtml(id)}">Inspect</button>
                      </span>
                    </li>`
                    )
                    .join("")}
                </ul>`
                  : `<p class="muted">Nothing is overdue. Newly answered expressions return here once their review interval passes.</p>`
              }
            </section>

            <section class="detail-section learn-section" aria-labelledby="learn-progress-title">
              <h2 id="learn-progress-title" class="display-title learn-section-title">Progress over time</h2>
              <p style="font-size:0.95rem;">${escapeHtml(stats.trendText)}</p>
              <p class="muted" style="font-size:0.92rem;margin-top:0.4rem;">${
                data.activity.length
                  ? `Active on ${stats.last7.activeDays} of the last 7 days · ${stats.last7.attempts} attempts this week${stats.contextualAccuracy === null ? "" : ` · Situation Practice accuracy ${stats.contextualAccuracy}%`}.`
                  : "Activity-day tracking starts with your next practice answer (older attempts predate the activity log)."
              }</p>
              ${
                stats.hardestIds.length
                  ? `
                <h3 class="detail-section-title" style="margin-top:1rem;">Most difficult so far</h3>
                <ul class="learn-row-list">
                  ${stats.hardestIds
                    .map(
                      (id) => `
                    <li class="learn-row">
                      <span>${exprLine(id)}<br><span class="subtle" style="font-size:0.85rem;">missed ${data.reviews[id].attempts - data.reviews[id].correctCount} of ${data.reviews[id].attempts}</span></span>
                      <span class="learn-row-actions"><button type="button" class="btn btn-sm" data-practice-id="${escapeHtml(id)}">Review</button></span>
                    </li>`
                    )
                    .join("")}
                </ul>`
                  : ""
              }
              ${
                stats.easierIds.length
                  ? `
                <h3 class="detail-section-title" style="margin-top:1rem;">Becoming easier to remember</h3>
                <ul class="learn-row-list">
                  ${stats.easierIds
                    .map(
                      (id) => `
                    <li class="learn-row">
                      <span>${exprLine(id)}<br><span class="subtle" style="font-size:0.85rem;">${data.reviews[id].lastWasCorrect === true && data.reviews[id].intervalDays >= 7 ? "mastered" : "remembered"} · review interval ${data.reviews[id].intervalDays}d</span></span>
                    </li>`
                    )
                    .join("")}
                </ul>`
                  : ""
              }
              ${
                stats.recentActivity.length
                  ? `
                <h3 class="detail-section-title" style="margin-top:1rem;">Recent activity</h3>
                <p class="muted" style="font-size:0.9rem;">${stats.recentActivity
                  .map((e) => {
                    const expr = byId.get(e.expressionId);
                    const when = new Date(e.at).toLocaleDateString();
                    return `${when}: ${expr ? expr.transliteration : e.expressionId} — ${e.correct ? "appropriate" : "needs revision"}`;
                  })
                  .join(" · ")}</p>`
                  : ""
              }
              <p class="subtle" style="font-size:0.82rem;margin-top:0.9rem;">Labels: <strong>attempted</strong> = answered at least once · <strong>remembered</strong> = 2+ attempts, most recent correct · <strong>mastered</strong> = 3+ attempts, most recent correct, with a review interval of 7+ days · <strong>struggling</strong> = most recent answer incorrect.</p>
            </section>`
        }

        ${pathwaySection()}
      </div>
    `;

    bindEvents();
  }

  function startSession() {
    const { data } = snapshot();
    const built = buildDailySession({ reviews: data.reviews, byId, scenarios });
    if (!built.items.length) return;
    session = { items: built.items, index: 0, answers: [], answeredId: null, feedback: null, done: false };
    // Scenario options need a shuffled order per question; build once up front.
    for (const item of session.items) {
      if (item.kind === "scenario") {
        const ids = [item.scenario.correctId, ...item.scenario.distractorIds];
        item.scenarioOptions = shuffleWith(ids.map((id) => byId.get(id)).filter(Boolean));
      }
    }
    render();
    root.querySelector("#learn-session-question")?.focus();
  }

  function bindEvents() {
    root.querySelector("#learn-start-btn")?.addEventListener("click", startSession);

    root.querySelectorAll("[data-practice-id]").forEach((btn) => {
      btn.addEventListener("click", () => {
        setPracticeFocus({ expressionId: btn.getAttribute("data-practice-id") });
        window.location.hash = "practice";
      });
    });
    root.querySelectorAll("[data-explore-id]").forEach((btn) => {
      btn.addEventListener("click", () => {
        setExploreFocus(btn.getAttribute("data-explore-id"));
        window.location.hash = "explore";
      });
    });

    if (!session) return;

    root.querySelectorAll("[data-session-option-id]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (session.answeredId !== null) return;
        const item = session.items[session.index];
        session.answeredId = btn.getAttribute("data-session-option-id");
        session.feedback = evaluateSessionAnswer(item, session.answeredId, byId);
        recordPracticeResult(item.expressionId, session.feedback.isCorrect, null, {
          contextual: Boolean(session.feedback.contextual),
        });
        session.answers.push({ expressionId: item.expressionId, kind: item.kind, correct: session.feedback.isCorrect });
        render();
        const box = root.querySelector("#learn-feedback");
        if (box) {
          box.focus({ preventScroll: true });
          animateDetailReveal(box.closest(".practice-reveal-box") || box);
        }
      });
    });

    root.querySelector("#learn-next-btn")?.addEventListener("click", () => {
      if (session.index + 1 >= session.items.length) {
        session.done = true;
      } else {
        session.index += 1;
        session.answeredId = null;
        session.feedback = null;
      }
      render();
      root.querySelector("#learn-session-question")?.focus();
    });

    root.querySelector("#learn-done-btn")?.addEventListener("click", () => {
      session = null;
      render();
    });
  }

  render();
}
