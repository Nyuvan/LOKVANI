import { toggleSave, recordExplored, recordPracticeResult, setPracticeFocus, consumeExploreFocus } from "../../js/storage.js";
import { escapeHtml, updateSavedBadges } from "../../components/nav.js";
import { renderExpressionCard, renderDetailPanel, bindSpeechButton } from "../../components/expressionCard.js";
import { animateDetailReveal } from "../../js/animations.js";
import { stopSpeech } from "../../js/speech.js";
import { renderAtlasSection } from "./atlasSection.js";
import { buildMisunderstandings, buildRecallChallenge, deriveRegisterOptions, evaluateRecall, findScenarioFor, getAlternatives } from "./explorerEngine.js";

// Respect prefers-reduced-motion for programmatic scrolling (CSS gates the rest).
function scrollBehavior() {
  return window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
}

export function renderExploreView(root, expressions, initialFocusId = null, atlasThemes = [], scenarios = [], alternativeGroups = []) {
  const byId = new Map(expressions.map((e) => [e.id, e]));
  // One-shot focus from the Learning Hub; an explicit caller-supplied id wins.
  const pendingExploreFocus = initialFocusId || consumeExploreFocus();
  if (pendingExploreFocus && byId.has(pendingExploreFocus)) initialFocusId = pendingExploreFocus;
  const categories = ["All", ...new Set(expressions.map((e) => e.category))];
  const registers = deriveRegisterOptions(expressions);

  const state = {
    query: "",
    category: "All",
    register: "All",
    selectedId: initialFocusId || expressions[0]?.id || null,
    comparisonIndex: 0,
    recallById: {},
  };

  function ensureRecall(expr) {
    if (!state.recallById[expr.id]) {
      state.recallById[expr.id] = {
        challenge: buildRecallChallenge(expr, byId, scenarios),
        answeredId: null,
        feedback: null,
      };
    }
    return state.recallById[expr.id];
  }

  if (state.selectedId) {
    recordExplored(state.selectedId);
  }

  function normalizeText(str) {
    return String(str ?? "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();
  }

  function getFiltered() {
    const q = normalizeText(state.query.trim());
    return expressions.filter((expr) => {
      if (state.category !== "All" && expr.category !== state.category) return false;
      if (state.register !== "All" && expr.register !== state.register) return false;
      if (!q) return true;

      const haystack = normalizeText(
        [
          expr.id,
          expr.hindi,
          expr.transliteration,
          expr.literalEnglish,
          expr.idiomaticEnglish,
          expr.intent,
          expr.category,
          ...(expr.situations || []),
        ].join(" ")
      );

      return haystack.includes(q);
    });
  }

  const shell = document.createElement("div");
  root.innerHTML = "";
  root.appendChild(shell);

  function renderResultsOnly() {
    // Detail content is about to be replaced wholesale: stop any speech first
    // so audio never outlives its Listen/Stop controls or writes to detached DOM.
    stopSpeech();
    const filtered = getFiltered();
    const selectedExpr = filtered.find((expr) => expr.id === state.selectedId) || filtered[0] || null;
    state.selectedId = selectedExpr?.id || null;
    const gridEl = shell.querySelector("#explore-grid");
    const metaEl = shell.querySelector("#explore-meta");
    const detailSlot = shell.querySelector("#explore-detail-slot");

    if (metaEl) {
      metaEl.textContent = `Showing ${filtered.length} of ${expressions.length} expressions`;
    }

    if (gridEl) {
      if (filtered.length === 0) {
        gridEl.innerHTML = `
          <div class="empty-state">
            <h3>No matching expressions</h3>
            <p>Try searching by communicative intent (for example: “soften”, “refuse”, “apology”, “food”) or reset your active filters.</p>
            <button type="button" class="btn btn-sm" id="reset-explore-filters">Clear search &amp; filters</button>
          </div>
        `;
        gridEl.querySelector("#reset-explore-filters")?.addEventListener("click", () => {
          state.query = "";
          state.category = "All";
          state.register = "All";
          renderFull();
        });
      } else {
        gridEl.innerHTML = filtered
          .map((expr, idx) =>
            renderExpressionCard(expr, { selectedId: state.selectedId, index: idx })
          )
          .join("");
      }
    }

    if (detailSlot) {
      detailSlot.innerHTML = renderDetailPanel(selectedExpr, {
        activeComparisonIndex: state.comparisonIndex,
        alternatives: selectedExpr ? getAlternatives(selectedExpr, byId, alternativeGroups) : [],
        misunderstandings: selectedExpr ? buildMisunderstandings(selectedExpr) : [],
        recall: selectedExpr ? ensureRecall(selectedExpr) : null,
        hasScenario: selectedExpr ? Boolean(findScenarioFor(selectedExpr.id, scenarios)) : false,
      });
      bindSpeechButton(detailSlot);
    }
  }

  function renderFull() {
    const featured = expressions[0];

    shell.innerHTML = `
      <div class="container">
        <section class="hero-editorial" data-gsap="hero">
          <div>
            <p class="kicker" data-gsap="hero-item">Hindi · Hinglish · Everyday communication</p>
            <h1 class="display-title hero-title" data-gsap="hero-item">
              Meaning lives in tone, relationship, and timing—not dictionaries alone.
            </h1>
            <p class="hero-lead" data-gsap="hero-item">
              Explore everyday Hindi and Hinglish together—from familiar slang to polite requests—and learn how meaning shifts with tone, relationship, and context.
            </p>
          </div>

          <aside class="hero-aside" data-gsap="hero-aside" aria-label="Featured contextual word">
            <p class="hero-aside-label">Atlas Specimen · 01</p>
            <p class="hero-aside-hindi hindi" lang="hi">${escapeHtml(featured.hindi)}</p>
            <p class="hero-aside-translit">${escapeHtml(featured.transliteration)} — literally “${escapeHtml(featured.literalEnglish)}”</p>
            <p class="hero-aside-note">
              Its meaning changes depending on how you say it. Flat pitch means <em>okay</em>; rising pitch means <em>wait, really?</em>
            </p>
          </aside>
        </section>

        <section class="explore-controls" aria-label="Search and filter expressions" data-gsap="reveal">
          <div class="search-row">
            <label for="explore-search" class="sr-only">Search words, transliteration, or communicative intent</label>
            <input
              id="explore-search"
              type="search"
              class="input"
              placeholder="Search Hindi, transliteration, English, or intent (e.g. 'polite no', 'accha', 'food')…"
              value="${escapeHtml(state.query)}"
            />
            <button type="button" class="btn" id="clear-search-btn">Reset</button>
          </div>

          <div class="filter-groups">
            <div class="filter-bar" role="group" aria-label="Filter by situation">
              <span class="filter-label">Situation</span>
              ${categories
                .map(
                  (cat) => `
                <button
                  type="button"
                  class="chip"
                  data-filter-category="${escapeHtml(cat)}"
                  aria-pressed="${state.category === cat ? "true" : "false"}"
                >
                  ${escapeHtml(cat)}
                </button>
              `
                )
                .join("")}
            </div>

            <div class="filter-bar" role="group" aria-label="Filter by register">
              <span class="filter-label">Register</span>
              ${registers
                .map(
                  (reg) => `
                <button
                  type="button"
                  class="chip"
                  data-filter-register="${escapeHtml(reg)}"
                  aria-pressed="${state.register === reg ? "true" : "false"}"
                >
                  ${escapeHtml(reg)}
                </button>
              `
                )
                .join("")}
            </div>
          </div>
        </section>

        <div class="results-meta">
          <span id="explore-meta"></span>
          <span>Click <strong>Inspect</strong> on any entry to compare registers &amp; listen</span>
        </div>

        <section class="explore-layout" aria-label="Expressions and contextual inspector">
          <div class="expression-ledger" id="explore-grid"></div>
          <div id="explore-detail-slot"></div>
        </section>

        ${atlasThemes.length ? renderAtlasSection(atlasThemes, expressions) : ""}
      </div>
    `;

    const searchInput = shell.querySelector("#explore-search");
    searchInput?.addEventListener("input", (e) => {
      state.query = e.target.value;
      renderResultsOnly();
    });

    shell.querySelector("#clear-search-btn")?.addEventListener("click", () => {
      state.query = "";
      state.category = "All";
      state.register = "All";
      renderFull();
    });

    shell.querySelectorAll("[data-filter-category]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.category = btn.getAttribute("data-filter-category");
        shell.querySelectorAll("[data-filter-category]").forEach((b) => {
          b.setAttribute("aria-pressed", b === btn ? "true" : "false");
        });
        renderResultsOnly();
      });
    });

    shell.querySelectorAll("[data-filter-register]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.register = btn.getAttribute("data-filter-register");
        shell.querySelectorAll("[data-filter-register]").forEach((b) => {
          b.setAttribute("aria-pressed", b === btn ? "true" : "false");
        });
        renderResultsOnly();
      });
    });

    renderResultsOnly();
  }

  // Event delegation scoped to this view's shell
  shell.addEventListener("click", (event) => {
    const btn = event.target.closest("[data-action], [data-atlas-open]");
    if (!btn) return;
    const action = btn.getAttribute("data-action");
    const id = btn.getAttribute("data-id");

    if (action === "inspect" && id) {
      state.selectedId = id;
      state.comparisonIndex = 0;
      recordExplored(id);
      renderResultsOnly();
      const detailEl = shell.querySelector("#explore-detail-slot .detail-panel");
      if (detailEl) {
        animateDetailReveal(detailEl);
        if (window.innerWidth < 980) {
          detailEl.scrollIntoView({ behavior: scrollBehavior(), block: "nearest" });
        }
      }
    } else if (action === "toggle-save" && id) {
      toggleSave(id);
      updateSavedBadges();
      renderResultsOnly();
    } else if (action === "select-comparison") {
      state.comparisonIndex = Number(btn.getAttribute("data-index")) || 0;
      renderResultsOnly();
    } else if (action === "recall-answer" && id) {
      const exprId = btn.getAttribute("data-expr-id");
      const recallState = exprId ? state.recallById[exprId] : null;
      if (recallState?.challenge && !recallState.answeredId) {
        recallState.answeredId = id;
        recallState.feedback = evaluateRecall(recallState.challenge, id, byId);
        // Scenario challenges count as contextual practice; description challenges
        // feed the same spaced review without inflating contextual counters.
        recordPracticeResult(exprId, recallState.feedback.isCorrect, null, {
          contextual: recallState.challenge.kind === "scenario",
        });
        renderResultsOnly();
        const box = shell.querySelector("#recall-feedback");
        if (box) {
          box.focus({ preventScroll: false });
          animateDetailReveal(box.closest(".practice-reveal-box") || box);
        }
      }
    } else if (action === "practice-expression" && id) {
      setPracticeFocus({ expressionId: id });
      window.location.hash = "practice";
    } else if (action === "practice-scenario" && id) {
      const scenario = findScenarioFor(id, scenarios);
      setPracticeFocus({ expressionId: id, scenarioId: scenario?.id || null });
      window.location.hash = "practice";
    } else if (btn.hasAttribute("data-atlas-open")) {
      const id = btn.getAttribute("data-atlas-open");
      state.selectedId = id;
      state.comparisonIndex = 0;
      recordExplored(id);
      renderResultsOnly();
      shell.querySelector("#explore-detail-slot")?.scrollIntoView({ behavior: scrollBehavior(), block: "start" });
    }
  });

  renderFull();
}
