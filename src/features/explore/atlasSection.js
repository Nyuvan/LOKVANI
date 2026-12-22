import { escapeHtml } from "../../components/nav.js";

export function renderAtlasSection(atlasThemes, expressions) {
  return `
    <section class="atlas-section">
      <header class="page-header" data-gsap="reveal">
        <p class="kicker">Linguistic Patterns &amp; Pragmatics</p>
        <h2 class="display-title page-title">Explore by linguistic lens</h2>
        <p class="page-lead">
          A compact guide to tone, social distance, code-switching, and the limits of what this collection can claim.
        </p>
      </header>

      <div class="atlas-grid">
        ${atlasThemes
          .map((theme) => {
            const related = expressions
              .filter((e) => (e.atlasTags || []).includes(theme.tag))
              .slice(0, 4);

            return `
              <article class="atlas-chapter" data-gsap="reveal">
                <div>
                  <p class="kicker">${escapeHtml(theme.kicker)}</p>
                  <h2 class="display-title atlas-title">${escapeHtml(theme.title)}</h2>
                  <p class="atlas-subtitle">${escapeHtml(theme.subtitle)}</p>

                  <div class="atlas-body">
                    <p><strong>${escapeHtml(theme.summary)}</strong></p>
                    ${theme.body.map((para) => `<p class="muted">${escapeHtml(para)}</p>`).join("")}
                  </div>

                  <p class="subtle" style="font-size:0.8rem;margin-top:1rem;">
                    <strong>Evidence status:</strong> ${escapeHtml(theme.evidenceLabel)}
                  </p>

                  ${
                    related.length > 0
                      ? `
                    <div class="atlas-related" aria-label="Related expressions in Explore">
                      ${related
                        .map(
                          (expr) => `
                        <button type="button" class="btn btn-sm" data-atlas-open="${escapeHtml(expr.id)}">
                          <span class="hindi" lang="hi">${escapeHtml(expr.hindi)}</span>
                          <span class="muted">· ${escapeHtml(expr.transliteration)}</span>
                        </button>
                      `
                        )
                        .join("")}
                    </div>
                  `
                      : ""
                  }
                </div>

                <aside class="atlas-matrix" aria-label="${escapeHtml(theme.matrixTitle)}">
                  <h3 class="detail-section-title" style="margin-bottom:0.5rem;">${escapeHtml(theme.matrixTitle)}</h3>
                  ${theme.matrix
                    .map(
                      (row) => `
                    <div class="matrix-row">
                      <p class="matrix-form hindi">${escapeHtml(row.form)}</p>
                      <p class="matrix-shift">${escapeHtml(row.shift)}</p>
                      <p class="matrix-note">${escapeHtml(row.note)}</p>
                    </div>
                  `
                    )
                    .join("")}
                </aside>
              </article>
            `;
          })
          .join("")}
      </div>
    </section>
  `;

}
