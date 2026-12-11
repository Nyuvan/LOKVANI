import { isSaved } from "../js/storage.js";
import { speakHindi } from "../js/speech.js";
import { escapeHtml } from "./nav.js";

export function renderEvidenceBadge(expr) {
  const status = expr.evidenceStatus;
  if (status === "documented") {
    return `<span class="badge badge-verified" title="${escapeHtml(expr.evidenceNote)}">Documented usage</span>`;
  }
  if (status === "variable") {
    return `<span class="badge badge-variable" title="${escapeHtml(expr.evidenceNote)}">Uncertain / variable</span>`;
  }
  return `<span class="badge badge-illustrative" title="${escapeHtml(expr.evidenceNote)}">Illustrative example</span>`;
}

export function renderExpressionCard(expr, { selectedId = null, index = null } = {}) {
  const saved = isSaved(expr.id);
  const selectedClass = selectedId === expr.id ? " is-selected" : "";
  const num = index !== null ? String(index + 1).padStart(2, "0") : null;

  return `
    <article class="expr-ledger-item${selectedClass}" data-expr-id="${escapeHtml(expr.id)}">
      <div class="expr-ledger-main">
        <div class="expr-card-top">
          <div class="expr-head-group">
            ${num ? `<span class="expr-num" aria-hidden="true">${num}</span>` : ""}
            <div>
              <p class="expr-hindi hindi" lang="hi">${escapeHtml(expr.hindi)}</p>
              <p class="expr-translit">${escapeHtml(expr.transliteration)}</p>
            </div>
          </div>
          ${renderEvidenceBadge(expr)}
        </div>

        <div class="expr-copy-group">
          <p class="expr-meaning">${escapeHtml(expr.idiomaticEnglish)}</p>
          <p class="expr-intent">${escapeHtml(expr.intent)}</p>
        </div>

        <div class="expr-card-footer">
          <div class="expr-meta-tags">
            <span class="badge badge-register">${escapeHtml(expr.register)}</span>
            <span class="subtle expr-cat-label">${escapeHtml(expr.category)}</span>
          </div>
          <div class="expr-actions">
            <button
              type="button"
              class="btn btn-sm"
              data-action="toggle-save"
              data-id="${escapeHtml(expr.id)}"
              aria-pressed="${saved ? "true" : "false"}"
            >
              ${saved ? "Saved" : "Save"}
            </button>
            <button
              type="button"
              class="btn btn-sm btn-primary"
              data-action="inspect"
              data-id="${escapeHtml(expr.id)}"
              aria-expanded="${selectedId === expr.id ? "true" : "false"}"
            >
              ${selectedId === expr.id ? "Inspecting" : "Inspect"}
            </button>
          </div>
        </div>
      </div>
    </article>
  `;
}

export function renderDetailPanel(expr, { activeComparisonIndex = 0 } = {}) {
  if (!expr) {
    return `
      <aside class="detail-panel" aria-label="Expression details">
        <p class="kicker">Contextual Inspector</p>
        <h2 class="display-title" style="font-size:1.4rem;margin:0.4rem 0 0.6rem;">Select an expression</h2>
        <p class="muted">
          Choose any entry from the atlas to read what it means, when people say it, and how it shifts across situations.
        </p>
      </aside>
    `;
  }

  const saved = isSaved(expr.id);
  const comparisons = Array.isArray(expr.comparisons) ? expr.comparisons : [];
  const safeIndex = Math.min(activeComparisonIndex, Math.max(0, comparisons.length - 1));
  const activeComp = comparisons[safeIndex];

  return `
    <aside class="detail-panel" aria-label="Expression details for ${escapeHtml(expr.transliteration)}">
      <div class="detail-header">
        <div class="detail-header-meta">
          <span class="kicker">${escapeHtml(expr.category)}</span>
          ${renderEvidenceBadge(expr)}
        </div>
        <h2 class="detail-hindi hindi" lang="hi">${escapeHtml(expr.hindi)}</h2>
        <p class="detail-translit">${escapeHtml(expr.transliteration)}</p>
        ${
          expr.literalEnglish
            ? `<p class="detail-lit"><strong>Literal words:</strong> ${escapeHtml(expr.literalEnglish)}</p>`
            : ""
        }
        <p class="detail-idiom"><strong>In conversation:</strong> ${escapeHtml(expr.idiomaticEnglish)}</p>

        <div class="detail-toolbar">
          <button
            type="button"
            class="btn btn-sm"
            data-action="speak"
            data-hindi="${escapeHtml(expr.hindi)}"
          >
            Listen (Hindi)
          </button>
          <button
            type="button"
            class="btn btn-sm"
            data-action="toggle-save"
            data-id="${escapeHtml(expr.id)}"
            aria-pressed="${saved ? "true" : "false"}"
          >
            ${saved ? "Saved in Phrasebook" : "Save to Phrasebook"}
          </button>
        </div>
        <p class="speech-feedback" id="speech-feedback" role="status" aria-live="polite"></p>
      </div>

      <div class="detail-section">
        <h3 class="detail-section-title">What does it mean?</h3>
        <p>${escapeHtml(expr.contextualMeaning)}</p>
        ${
          expr.exampleConversation
            ? `<blockquote class="example-quote">${escapeHtml(expr.exampleConversation)}</blockquote>`
            : ""
        }
      </div>

      <div class="detail-section">
        <h3 class="detail-section-title">What tone does it convey?</h3>
        <p class="muted">${escapeHtml(expr.tone)}</p>
      </div>

      <div class="detail-section">
        <h3 class="detail-section-title">When do people say it?</h3>
        <p style="font-size:0.93rem;">${escapeHtml(expr.whenToUse)}</p>
        <p class="muted" style="font-size:0.92rem;margin-top:0.45rem;">
          <strong>When to avoid it:</strong> ${escapeHtml(expr.whenToAvoid)}
        </p>
        ${
          expr.limitations
            ? `<p class="subtle" style="font-size:0.86rem;margin-top:0.45rem;"><strong>Regional / generational scope:</strong> ${escapeHtml(expr.limitations)}</p>`
            : ""
        }
      </div>

      ${
        comparisons.length > 0
          ? `
        <div class="detail-section">
          <h3 class="detail-section-title">How it shifts across situations</h3>
          <div class="comparison-tabs" role="tablist" aria-label="Register comparisons">
            ${comparisons
              .map(
                (comp, idx) => `
              <button
                type="button"
                role="tab"
                class="chip"
                data-action="select-comparison"
                data-index="${idx}"
                aria-selected="${idx === safeIndex ? "true" : "false"}"
                aria-pressed="${idx === safeIndex ? "true" : "false"}"
              >
                ${escapeHtml(comp.register)}
              </button>
            `
              )
              .join("")}
          </div>
          ${
            activeComp
              ? `
            <div class="comparison-box" role="tabpanel">
              <p class="comparison-hindi hindi" lang="hi">${escapeHtml(activeComp.hindi)}</p>
              <p class="comparison-translit">${escapeHtml(activeComp.transliteration)}</p>
              <p class="comparison-english">“${escapeHtml(activeComp.english)}”</p>
              <p class="comparison-context">${escapeHtml(activeComp.context)}</p>
            </div>
          `
              : ""
          }
        </div>
      `
          : ""
      }

      ${
        expr.codeSwitchNote
          ? `
        <div class="detail-section">
          <h3 class="detail-section-title">Hindi–English Mixing</h3>
          <p style="font-size:0.92rem;">${escapeHtml(expr.codeSwitchNote)}</p>
        </div>
      `
          : ""
      }

      ${
        expr.linguisticNote
          ? `
        <details class="linguistic-details">
          <summary>Optional linguistic note</summary>
          <p>${escapeHtml(expr.linguisticNote)}</p>
        </details>
      `
          : ""
      }

      <div class="detail-section" style="margin-bottom:0;margin-top:1rem;">
        <h3 class="detail-section-title">Source &amp; Evidence Note</h3>
        <p class="muted" style="font-size:0.85rem;">${escapeHtml(expr.evidenceNote)}</p>
      </div>
    </aside>
  `;
}

export function bindSpeechButton(container) {
  const feedback = container.querySelector("#speech-feedback");
  const speakBtn = container.querySelector('[data-action="speak"]');
  if (!speakBtn) return;

  speakBtn.addEventListener("click", () => {
    const text = speakBtn.getAttribute("data-hindi");
    speakHindi(text, (res) => {
      if (feedback) {
        feedback.textContent = res.message || "";
      }
    });
  });
}
