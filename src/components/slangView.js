import { toggleSave, recordExplored } from "../js/storage.js";
import { escapeHtml, updateSavedBadges } from "./nav.js";
import { renderExpressionCard, renderDetailPanel, bindSpeechButton } from "./expressionCard.js";
import { animateDetailReveal } from "../js/animations.js";

function normalizeText(str) {
  return String(str ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

export function renderSlangView(root, slangItems, initialFocusId = null) {
  const categories = ["All", ...new Set(slangItems.map((e) => e.category))];

  const state = {
    query: "",
    category: "All",
    selectedId: initialFocusId || slangItems[0]?.id || null,
  };

  if (state.selectedId) {
    recordExplored(state.selectedId);
  }

  function getFiltered() {
    const q = normalizeText(state.query.trim());
    return slangItems.filter((item) => {
      if (state.category !== "All" && item.category !== state.category) return false;
      if (!q) return true;
      const haystack = normalizeText(
        [
          item.id,
          item.hindi,
          item.transliteration,
          item.idiomaticEnglish,
          item.intent,
          item.category,
          item.tone,
          item.limitations,
        ].join(" ")
      );
      return haystack.includes(q);
    });
  }

  const shell = document.createElement("div");
  root.innerHTML = "";
  root.appendChild(shell);

  function renderResultsOnly() {
    const filtered = getFiltered();
    const listEl = shell.querySelector("#slang-grid");
    const metaEl = shell.querySelector("#slang-meta");
    const detailSlot = shell.querySelector("#slang-detail-slot");

    if (metaEl) {
      metaEl.textContent = `Showing ${filtered.length} of ${slangItems.length} expressions`;
    }

    if (listEl) {
      if (filtered.length === 0) {
        listEl.innerHTML = `
          <div class="empty-state">
            <h3>No matching slang or Hinglish expressions</h3>
            <p>Try another keyword (like “jugaad”, “meme”, “Mumbai”, or “chill”) or clear the category filter.</p>
            <button type="button" class="btn btn-sm" id="reset-slang-filters">Show all (${slangItems.length})</button>
          </div>
        `;
        listEl.querySelector("#reset-slang-filters")?.addEventListener("click", () => {
          state.query = "";
          state.category = "All";
          renderFull();
        });
      } else {
        listEl.innerHTML = filtered
          .map((item, idx) =>
            renderExpressionCard(item, { selectedId: state.selectedId, index: idx })
          )
          .join("");
      }
    }

    if (detailSlot) {
      const selected = slangItems.find((e) => e.id === state.selectedId) || filtered[0] || null;
      detailSlot.innerHTML = renderDetailPanel(selected);
      bindSpeechButton(detailSlot);
    }
  }

  function renderFull() {
    shell.innerHTML = `
      <div class="container">
        <section class="slang-masthead" data-gsap="reveal">
          <div>
            <p class="kicker">Living Vernacular · Youth, Internet &amp; Street Speech</p>
            <h1 class="display-title page-title">Slang &amp; Hinglish</h1>
            <p class="page-lead">
              Informal Hindi, college banter, meme language, and everyday Hindi–English blends. Save any entry to your Phrasebook or practise it in Practice.
            </p>
          </div>
          <div class="slang-masthead-specimen" aria-hidden="true">
            <span class="hindi slang-watermark" lang="hi">जुगाड़ · सीन</span>
          </div>
        </section>

        <section class="explore-controls" aria-label="Search and filter slang expressions">
          <div class="search-row">
            <label for="slang-search" class="sr-only">Search slang, transliteration, or meaning</label>
            <input
              id="slang-search"
              type="search"
              class="input"
              placeholder="Search slang, transliteration, or meaning (e.g. 'jugaad', 'meme', 'sorted')…"
              value="${escapeHtml(state.query)}"
            />
            <button type="button" class="btn" id="clear-slang-btn">Reset</button>
          </div>

          <div class="filter-bar" role="group" aria-label="Filter by slang category">
            <span class="filter-label">Category</span>
            ${categories
              .map(
                (cat) => `
              <button
                type="button"
                class="chip"
                data-slang-category="${escapeHtml(cat)}"
                aria-pressed="${state.category === cat ? "true" : "false"}"
              >
                ${escapeHtml(cat)}
              </button>
            `
              )
              .join("")}
          </div>
        </section>

        <div class="results-meta">
          <span id="slang-meta"></span>
          <span>Saved items sync directly with <strong>My Phrasebook</strong> &amp; <strong>Practice</strong></span>
        </div>

        <section class="explore-layout" aria-label="Slang expressions and contextual inspector">
          <div class="expression-ledger" id="slang-grid"></div>
          <div id="slang-detail-slot"></div>
        </section>
      </div>
    `;

    shell.querySelector("#slang-search")?.addEventListener("input", (e) => {
      state.query = e.target.value;
      renderResultsOnly();
    });

    shell.querySelector("#clear-slang-btn")?.addEventListener("click", () => {
      state.query = "";
      state.category = "All";
      renderFull();
    });

    shell.querySelectorAll("[data-slang-category]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.category = btn.getAttribute("data-slang-category");
        shell.querySelectorAll("[data-slang-category]").forEach((b) => {
          b.setAttribute("aria-pressed", b === btn ? "true" : "false");
        });
        renderResultsOnly();
      });
    });

    renderResultsOnly();
  }

  shell.addEventListener("click", (event) => {
    const btn = event.target.closest("[data-action]");
    if (!btn) return;
    const action = btn.getAttribute("data-action");
    const id = btn.getAttribute("data-id");

    if (action === "inspect" && id) {
      state.selectedId = id;
      recordExplored(id);
      renderResultsOnly();
      const detailEl = shell.querySelector("#slang-detail-slot .detail-panel");
      if (detailEl) {
        animateDetailReveal(detailEl);
        if (window.innerWidth < 980) {
          detailEl.scrollIntoView({ behavior: "smooth", block: "nearest" });
        }
      }
    } else if (action === "toggle-save" && id) {
      toggleSave(id);
      updateSavedBadges();
      renderResultsOnly();
    }
  });

  renderFull();
}
