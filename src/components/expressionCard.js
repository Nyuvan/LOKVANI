import { isSaved } from "../js/storage.js";
import { speakHindi, stopSpeech } from "../js/speech.js";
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

export function renderDetailPanel(
  expr,
  { activeComparisonIndex = 0, alternatives = [], misunderstandings = [], recall = null, hasScenario = false } = {}
) {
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
  const recallAnswered = Boolean(recall?.answeredId);
  const recallFeedback = recall?.feedback || null;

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
        <p class="detail-intent-line"><strong>Communicative job:</strong> ${escapeHtml(expr.intent)}</p>

        <div class="detail-toolbar">
          <button
            type="button"
            class="btn btn-sm"
            data-action="speak"
            data-hindi="${escapeHtml(expr.hindi)}"
            aria-label="Listen to ${escapeHtml(expr.transliteration)} with your browser's Hindi voice (text-to-speech, not a recording)"
          >
            Listen (Hindi)
          </button>
          <button
            type="button"
            class="btn btn-sm"
            data-action="stop-speech"
            id="speech-stop-btn"
            disabled
          >
            Stop
          </button>
          <button
            type="button"
            class="btn btn-sm"
            data-action="toggle-save"
            data-id="${escapeHtml(expr.id)}"
            aria-pressed="${saved ? "true" : "false"}"
          >
            ${saved ? "Saved in Collection" : "Save to Collection"}
          </button>
          ${
            hasScenario
              ? `<button type="button" class="btn btn-sm btn-primary" data-action="practice-scenario" data-id="${escapeHtml(expr.id)}">Try its situation</button>`
              : ""
          }
          <button type="button" class="btn btn-sm ${hasScenario ? "" : "btn-primary"}" data-action="practice-expression" data-id="${escapeHtml(expr.id)}">Practice this expression</button>
        </div>
        <p class="speech-feedback" id="speech-feedback" role="status" aria-live="polite">Browser Hindi voice (device text-to-speech — not a native-speaker recording). If no Hindi voice is installed, use the transliteration above.</p>
      </div>

      <div class="detail-section">
        <h3 class="detail-section-title">What it actually means</h3>
        <p>${escapeHtml(expr.contextualMeaning)}</p>
        ${
          expr.exampleConversation
            ? `
          <blockquote class="example-quote">${escapeHtml(expr.exampleConversation)}</blockquote>
          <p class="subtle example-caption">Illustrative dialogue — wording examples in this dataset are written to show the pattern, not recorded speech.</p>
        `
            : ""
        }
      </div>

      <div class="detail-section">
        <h3 class="detail-section-title">Tone &amp; register</h3>
        <p><span class="badge badge-register">${escapeHtml(expr.register)}</span>
        <span class="muted"> recorded register for this entry</span></p>
        <p class="muted" style="margin-top:0.45rem;">${escapeHtml(expr.tone)}</p>
        ${
          Array.isArray(expr.situations) && expr.situations.length
            ? `<p style="font-size:0.9rem;margin-top:0.45rem;"><strong>Typical situations:</strong> ${expr.situations.map((s) => escapeHtml(s)).join(" · ")}</p>`
            : ""
        }
        ${
          expr.limitations
            ? `<p class="subtle" style="font-size:0.86rem;margin-top:0.45rem;"><strong>Scope note:</strong> ${escapeHtml(expr.limitations)}</p>`
            : ""
        }
      </div>

      <div class="detail-section">
        <h3 class="detail-section-title">When to use it</h3>
        <p style="font-size:0.93rem;">${escapeHtml(expr.whenToUse)}</p>
      </div>

      <div class="detail-section">
        <h3 class="detail-section-title">When not to use it</h3>
        <p class="muted" style="font-size:0.92rem;">${escapeHtml(expr.whenToAvoid)}</p>
        ${
          misunderstandings.length
            ? `
          <h4 class="detail-sub-title">Common misunderstandings</h4>
          <ul class="misunderstanding-list">
            ${misunderstandings
              .map(
                (item) => `
              <li><strong>${escapeHtml(item.title)}:</strong> ${escapeHtml(item.text)}</li>`
              )
              .join("")}
          </ul>
        `
            : ""
        }
      </div>

      ${
        alternatives.length
          ? `
        <div class="detail-section">
          <h3 class="detail-section-title">Same job, different fit</h3>
          <p class="muted" style="font-size:0.9rem;">Other expressions used for a similar purpose. The difference is usually who you say it to, and how warm, blunt or formal it sounds.</p>
          <ul class="alternative-list">
            ${alternatives
              .map(({ expression: alt, groupLabel, differenceNote }) => `
              <li class="alternative-item">
                <button type="button" class="alternative-head" data-action="inspect" data-id="${escapeHtml(alt.id)}" aria-label="Inspect ${escapeHtml(alt.transliteration)}">
                  <span class="hindi" lang="hi">${escapeHtml(alt.hindi)}</span>
                  <span class="muted" style="font-style:italic;">(${escapeHtml(alt.transliteration)})</span>
                  <span class="badge badge-register">${escapeHtml(alt.register)}</span>
                </button>
                <p class="alternative-note"><span class="subtle">${escapeHtml(groupLabel)}.</span> ${escapeHtml(differenceNote)}</p>
              </li>`)
              .join("")}
          </ul>
        </div>
      `
          : ""
      }

      ${
        comparisons.length > 0
          ? `
        <div class="detail-section">
          <h3 class="detail-section-title">Same expression, different register</h3>
          <div class="comparison-tabs" role="group" aria-label="Register comparisons">
            ${comparisons
              .map(
                (comp, idx) => `
              <button
                type="button"
                class="chip"
                data-action="select-comparison"
                data-index="${idx}"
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
            <div class="comparison-box">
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
        recall?.challenge
          ? `
        <div class="detail-section recall-section">
          <h3 class="detail-section-title">Recall challenge</h3>
          ${
            recall.challenge.kind === "scenario"
              ? `
            <p class="muted" style="font-size:0.9rem;"><strong>Who:</strong> ${escapeHtml(recall.challenge.scenario.relationship)} · <strong>Register needed:</strong> ${escapeHtml(recall.challenge.scenario.registerNeed)}</p>
            <p style="font-size:0.95rem;margin-top:0.5rem;">${escapeHtml(recall.challenge.scenario.situation)}</p>
            <p style="margin-top:0.45rem;"><strong>Which expression fits best?</strong></p>
          `
              : `
            <p style="font-size:0.95rem;">Which description matches when <span class="hindi" lang="hi">${escapeHtml(expr.hindi)}</span> (${escapeHtml(expr.transliteration)}) is used appropriately?</p>
          `
          }
          <div class="practice-options recall-options" role="group" aria-label="Recall challenge options">
            ${recall.challenge.options
              .map((opt) => {
                let cls = "option-btn";
                let suffix = "";
                if (recallAnswered) {
                  if (opt.id === recall.challenge.correctId) {
                    cls += " is-correct";
                    suffix = " — appropriate";
                  } else if (opt.id === recall.answeredId) {
                    cls += " is-wrong";
                    suffix = " — your choice";
                  }
                }
                const body =
                  recall.challenge.kind === "scenario"
                    ? `<span class="hindi" lang="hi" style="font-weight:600;">${escapeHtml(opt.hindi)}</span> <span class="muted" style="font-style:italic;">(${escapeHtml(opt.transliteration)})</span>`
                    : `${escapeHtml(opt.whenToUse)}`;
                return `
              <button type="button" class="${cls}" data-action="recall-answer" data-id="${escapeHtml(opt.id)}" data-expr-id="${escapeHtml(expr.id)}" ${recallAnswered ? "disabled" : ""}>
                ${body}${escapeHtml(suffix)}
              </button>`;
              })
              .join("")}
          </div>
          ${
            recallAnswered && recallFeedback
              ? `
            <div class="practice-reveal-box" aria-live="polite">
              <h4 tabindex="-1" id="recall-feedback" style="font-size:0.95rem;margin-bottom:0.35rem;">${escapeHtml(recallFeedback.headline)}</h4>
              <p style="font-size:0.92rem;">${escapeHtml(recallFeedback.why)}</p>
              ${
                recallFeedback.comparison
                  ? `<p class="muted" style="font-size:0.9rem;margin-top:0.35rem;">${escapeHtml(recallFeedback.comparison)}</p>`
                  : ""
              }
              <p class="muted" style="font-size:0.9rem;margin-top:0.35rem;"><strong>Watch out:</strong> ${escapeHtml(recallFeedback.watchOut)}</p>
              ${
                recallFeedback.needsRevision
                  ? `<p style="font-size:0.9rem;margin-top:0.35rem;">Recorded in your spaced review — this will come back for revision.</p>`
                  : ""
              }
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
        ${
          Array.isArray(expr.sources) && expr.sources.length
            ? `
          <ul class="source-list">
            ${expr.sources
              .map((src) => {
                const byline = [src.author, src.publisher].filter(Boolean).map(escapeHtml).join(", ");
                const link =
                  typeof src.url === "string" && src.url.startsWith("https://")
                    ? ` <a href="${escapeHtml(src.url)}" target="_blank" rel="noopener noreferrer">publisher page</a>`
                    : "";
                return `<li><strong>${escapeHtml(src.title)}</strong>${byline ? ` — ${byline}` : ""}${link}${src.note ? `<br><span class="subtle">${escapeHtml(src.note)}</span>` : ""}</li>`;
              })
              .join("")}
          </ul>`
            : ""
        }
        ${
          expr.reviewStatus === "pending-human-review"
            ? `<p class="subtle" style="font-size:0.8rem;margin-top:0.4rem;">Not yet independently reviewed by a fluent-speaker panel; examples are illustrative unless the note above says otherwise.</p>`
            : ""
        }
      </div>
    </aside>
  `;
}

// Shared Listen/Stop binding for Explorer and My Collection. Selectors let
// Collection bind one pair per saved card instead of one shared feedback line.
export function bindSpeechButton(
  container,
  { speak = '[data-action="speak"]', stop = '[data-action="stop-speech"]', feedback = "#speech-feedback" } = {}
) {
  const feedbackEl = container.querySelector(feedback);
  const speakBtn = container.querySelector(speak);
  const stopBtn = container.querySelector(stop);
  if (!speakBtn) return;

  speakBtn.addEventListener("click", () => {
    const text = speakBtn.getAttribute("data-hindi") ?? speakBtn.getAttribute("data-pb-speak");
    speakHindi(text, (res) => {
      // The panel may have been re-rendered (which stops speech); never write
      // to a detached node.
      if (feedbackEl?.isConnected) feedbackEl.textContent = res.message || "";
      if (stopBtn?.isConnected) stopBtn.disabled = !res.speaking;
    });
  });

  stopBtn?.addEventListener("click", () => {
    stopSpeech();
    if (feedbackEl?.isConnected) feedbackEl.textContent = "Playback stopped.";
    if (stopBtn.isConnected) stopBtn.disabled = true;
  });
}
