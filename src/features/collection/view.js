import {
  getSavedEntries,
  toggleSave,
  updateNote,
  getExploredHistory,
  clearExploredHistory,
} from "../../js/storage.js";
import { escapeHtml, updateSavedBadges } from "../../components/nav.js";
import { renderEvidenceBadge, bindSpeechButton } from "../../components/expressionCard.js";
import { stopSpeech } from "../../js/speech.js";

export function renderCollectionView(root, expressions, onOpenInExplore) {
  const byId = new Map(expressions.map((e) => [e.id, e]));
  let searchQuery = "";

  function render() {
    // Re-rendering replaces every card (and its Stop control): stop speech first.
    stopSpeech();
    const savedList = getSavedEntries()
      .map((entry) => ({ ...entry, expr: byId.get(entry.id) }))
      .filter((entry) => Boolean(entry.expr));

    const normalize = (s) =>
      String(s ?? "")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase();

    const q = normalize(searchQuery.trim());
    const filteredSaved = savedList.filter(({ expr, note }) => {
      if (!q) return true;
      return normalize(
        [expr.id, expr.hindi, expr.transliteration, expr.idiomaticEnglish, expr.intent, note].join(
          " "
        )
      ).includes(q);
    });

    const historyItems = getExploredHistory()
      .map((id) => byId.get(id))
      .filter(Boolean);

    root.innerHTML = `
      <div class="container">
        <header class="page-header" data-gsap="reveal">
          <p class="kicker">Personal Collection</p>
          <h1 class="display-title page-title">My Collection</h1>
          <p class="page-lead">
            Saved expressions and personal notes are stored locally in your browser. Use notes to record where you heard a phrase or who you'd use it with.
          </p>
        </header>

        ${
          savedList.length > 0
            ? `
          <div class="explore-controls">
            <div class="search-row">
              <label for="phrasebook-search" class="sr-only">Search saved expressions and notes</label>
              <input
                id="phrasebook-search"
                type="search"
                class="input"
                placeholder="Search saved phrases or your personal notes…"
                value="${escapeHtml(searchQuery)}"
              />
              <button type="button" class="btn" id="phrasebook-clear-search">Clear</button>
            </div>
          </div>
        `
            : ""
        }

        ${
          savedList.length === 0
            ? `
          <div class="empty-state">
            <h3>Your collection is empty</h3>
            <p>Save expressions from Explore to build a personal collection of tones, registers, and notes.</p>
            <a href="#explore" class="btn btn-primary" data-nav="explore">Browse Explore</a>
          </div>
        `
            : filteredSaved.length === 0
            ? `
          <div class="empty-state">
            <h3>No saved entries match “${escapeHtml(searchQuery)}”</h3>
            <p>Try a different keyword or clear the search filter.</p>
            <button type="button" class="btn btn-sm" id="phrasebook-reset-empty">Show all saved (${savedList.length})</button>
          </div>
        `
            : `
          <div class="phrasebook-grid" id="phrasebook-grid">
            ${filteredSaved
              .map(
                ({ id, note, expr }) => `
              <article class="expr-card" data-phrasebook-id="${escapeHtml(id)}">
                <div class="expr-card-top">
                  <div>
                    <p class="expr-hindi hindi" lang="hi">${escapeHtml(expr.hindi)}</p>
                    <p class="expr-translit">${escapeHtml(expr.transliteration)}</p>
                  </div>
                  ${renderEvidenceBadge(expr)}
                </div>

                <div>
                  <p class="expr-meaning">${escapeHtml(expr.idiomaticEnglish)}</p>
                  <p class="expr-intent">${escapeHtml(expr.intent)}</p>
                </div>

                <div>
                  <label for="note-${escapeHtml(id)}" class="detail-section-title" style="display:block;margin-bottom:0.35rem;">
                    Personal Note
                  </label>
                  <textarea
                    id="note-${escapeHtml(id)}"
                    class="textarea"
                    data-note-id="${escapeHtml(id)}"
                    placeholder="Add context, reminder, or a custom example…"
                  >${escapeHtml(note)}</textarea>
                  <p class="subtle" style="font-size:0.76rem;margin-top:0.25rem;" data-note-status="${escapeHtml(id)}">Saved locally</p>
                </div>

                <div class="expr-card-footer">
                  <div class="expr-actions">
                    <button type="button" class="btn btn-sm" data-pb-speak="${escapeHtml(expr.hindi)}" aria-label="Listen to ${escapeHtml(expr.transliteration)} with your browser's Hindi voice (text-to-speech, not a recording)">Listen</button>
                    <button type="button" class="btn btn-sm" data-pb-stop disabled>Stop</button>
                    <button type="button" class="btn btn-sm" data-pb-open="${escapeHtml(id)}">Open in Explore</button>
                  </div>
                  <button type="button" class="btn btn-sm" data-pb-remove="${escapeHtml(id)}">Remove</button>
                </div>
                <p class="speech-feedback" data-pb-feedback role="status" aria-live="polite" style="margin-top:0.5rem;"></p>
              </article>
            `
              )
              .join("")}
          </div>
          <p class="subtle" style="margin-top:0.75rem;font-size:0.8rem;">Listen uses your browser's built-in Hindi text-to-speech voice — a pronunciation aid, not a native-speaker recording. If no Hindi voice is installed, use the transliteration shown on each card.</p>
        `
        }

        <section class="history-strip" aria-label="Recently explored expressions">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:1rem;flex-wrap:wrap;">
            <div>
              <p class="kicker">Session &amp; Local History</p>
              <h2 class="display-title" style="font-size:1.35rem;margin-top:0.2rem;">Recently Explored</h2>
            </div>
            ${
              historyItems.length > 0
                ? `<button type="button" class="btn btn-sm" id="clear-history-btn">Clear history</button>`
                : ""
            }
          </div>

          ${
            historyItems.length === 0
              ? `<p class="muted" style="margin-top:0.6rem;">Expressions you inspect in Explore will appear here for quick revisiting.</p>`
              : `
            <div class="history-list">
              ${historyItems
                .map(
                  (expr) => `
                <button type="button" class="history-pill" data-pb-open="${escapeHtml(expr.id)}">
                  <span class="hindi" lang="hi">${escapeHtml(expr.hindi)}</span>
                  <span class="muted">(${escapeHtml(expr.transliteration)})</span>
                </button>
              `
                )
                .join("")}
            </div>
          `
          }
        </section>
      </div>
    `;

    const searchInput = root.querySelector("#phrasebook-search");
    searchInput?.addEventListener("input", (e) => {
      searchQuery = e.target.value;
      render();
      const restored = root.querySelector("#phrasebook-search");
      if (restored) {
        restored.focus();
        restored.setSelectionRange(searchQuery.length, searchQuery.length);
      }
    });

    root.querySelector("#phrasebook-clear-search")?.addEventListener("click", () => {
      searchQuery = "";
      render();
    });

    root.querySelector("#phrasebook-reset-empty")?.addEventListener("click", () => {
      searchQuery = "";
      render();
    });

    root.querySelectorAll("[data-note-id]").forEach((textarea) => {
      textarea.addEventListener("input", () => {
        const id = textarea.getAttribute("data-note-id");
        updateNote(id, textarea.value);
        const status = root.querySelector(`[data-note-status="${id}"]`);
        if (status) status.textContent = "Note saved";
      });
    });

    root.querySelectorAll("[data-pb-remove]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-pb-remove");
        toggleSave(id);
        updateSavedBadges();
        render();
      });
    });

    root.querySelectorAll("[data-pb-open]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-pb-open");
        onOpenInExplore(id);
      });
    });

    // One Listen/Stop/feedback group per saved card: feedback for card A can
    // never be overwritten by playback started from card B.
    root.querySelectorAll("[data-phrasebook-id]").forEach((card) => {
      bindSpeechButton(card, {
        speak: "[data-pb-speak]",
        stop: "[data-pb-stop]",
        feedback: "[data-pb-feedback]",
      });
    });

    root.querySelector("#clear-history-btn")?.addEventListener("click", () => {
      clearExploredHistory();
      render();
    });
  }

  render();
}
