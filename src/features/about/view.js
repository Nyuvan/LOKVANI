import { escapeHtml } from "../../components/nav.js";

export function renderAboutView(root, expressions) {
  const documented = expressions.filter((e) => e.evidenceStatus === "documented");
  const illustrative = expressions.filter((e) => e.evidenceStatus === "illustrative");
  const variable = expressions.filter((e) => e.evidenceStatus === "variable");

  root.innerHTML = `
    <div class="container">
      <header class="page-header" data-gsap="reveal">
        <p class="kicker">Methodology &amp; Transparency</p>
        <h1 class="display-title page-title">About &amp; Sources</h1>
        <p class="page-lead">
          LOKVANI is built as an honest, plain-language reference for Hindi and Hindi–English communication—never inventing citations, speaker surveys, or overbroad regional generalizations.
        </p>
      </header>

      <div class="about-grid">
        <section class="about-card" data-gsap="reveal">
          <h2>Purpose of LOKVANI</h2>
          <p>
            Most phrasebooks treat Hindi and English as word-for-word swaps. In real life, a single word like <span class="hindi" lang="hi">अच्छा</span> (<em>acchā</em>) or choosing between <span class="hindi" lang="hi">सुनो</span> (<em>suno</em>) and <span class="hindi" lang="hi">सुनिए</span> (<em>suniye</em>) communicates warmth, surprise, hesitation, or social distance.
          </p>
          <p>
            LOKVANI helps both Hindi learners and bilingual speakers understand what people actually mean, when to use an expression, and when to avoid it.
          </p>
        </section>

        <section class="about-card" data-gsap="reveal">
          <h2>Source Methodology &amp; References</h2>
          <p>Core grammatical and bilingual patterns draw on established reference works rather than invented claims:</p>
          <ul class="about-list">
            <li>Rupert Snell &amp; Simon Weightman, <em>Teach Yourself Hindi</em> (for pronoun tiers, imperative politeness, and everyday particles).</li>
            <li>Michael C. Shapiro, <em>A Primer of Modern Standard Hindi</em> (for grammatical structures and discourse usage).</li>
            <li>Braj B. Kachru's scholarship on Indian English and Hindi–English code-mixing (for bilingual conjunct verbs and discourse tags).</li>
          </ul>
        </section>

        <section class="about-card" data-gsap="reveal">
          <h2>Evidence Labels Explained</h2>
          <p>Every entry in LOKVANI is labeled honestly:</p>
          <ul class="about-list">
            <li>
              <strong>Documented usage (${documented.length} entries):</strong> Established grammar, particles, or idioms described in standard Hindi/Indian English references. Example dialogues remain illustrative.
            </li>
            <li>
              <strong>Illustrative example (${illustrative.length} entries):</strong> Realistic conversational examples written to show how a known pattern sounds in everyday speech, not drawn from a recorded corpus.
            </li>
            <li>
              <strong>Uncertain / variable (${variable.length} entries):</strong> Fast-moving youth or internet slang whose exact meaning or popularity shifts across groups and regions.
            </li>
          </ul>
        </section>

        <section class="about-card" data-gsap="reveal">
          <h2>Evidence, Sources &amp; Review Status</h2>
          <ul class="about-list">
            <li><strong>Documented usage</strong> follows patterns described in published Hindi/Hinglish references; where an entry's note names a specific work, it is listed under that entry's Source &amp; Evidence Note. Entries without a named source rely on the general documentation stated in their note — no citation is invented to fill the gap.</li>
            <li><strong>Illustrative examples</strong> (including all example dialogues and Practice scenarios) are teaching examples written to show a pattern. They are not recordings, interviews, or field observations, and LOKVANI claims no speaker interviews, locations, or corpus data.</li>
            <li><strong>Review status:</strong> entries are currently marked <em>pending human review</em>. No entry should be read as independently verified by a fluent-speaker panel until that status changes.</li>
            <li><strong>Speech:</strong> the Listen button uses your browser's built-in Hindi text-to-speech voice. It is a pronunciation aid, not a native-speaker recording, and some devices have no Hindi voice installed.</li>
          </ul>
        </section>

        <section class="about-card" data-gsap="reveal">
          <h2>Limitations &amp; Uncertainty</h2>
          <p>
            Spoken Hindi varies widely across regions, generations, and communities. This release:
          </p>
          <ul class="about-list">
            <li>Does not represent all regional dialects or rural/urban speech varieties.</li>
            <li>Does not include original field recordings, speaker percentages, or frequency counts.</li>
            <li>Relies on your browser's built-in <code>SpeechSynthesis</code> for optional audio, which depends on OS-installed Hindi voices.</li>
          </ul>
        </section>
      </div>

      <section class="about-card" style="margin-top:1.5rem;" data-gsap="reveal">
        <h2>Dataset Transparency Ledger (${expressions.length} Entries)</h2>
        <p class="muted" style="margin-bottom:0.85rem;">
          Exact status of all expressions currently loaded in Explore.
        </p>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:0.75rem;">
          ${expressions
            .map((expr) => {
              const badgeCls =
                expr.evidenceStatus === "documented"
                  ? "badge-verified"
                  : expr.evidenceStatus === "variable"
                  ? "badge-variable"
                  : "badge-illustrative";
              const badgeText =
                expr.evidenceStatus === "documented"
                  ? "Documented"
                  : expr.evidenceStatus === "variable"
                  ? "Variable"
                  : "Illustrative";

              return `
                <div style="padding:0.75rem;background:var(--bg-paper);border:1px solid var(--border);">
                  <div style="display:flex;justify-content:space-between;align-items:center;gap:0.5rem;">
                    <span class="hindi" lang="hi" style="font-weight:600;">${escapeHtml(expr.hindi)}</span>
                    <span class="badge ${badgeCls}">${badgeText}</span>
                  </div>
                  <p class="subtle" style="font-size:0.8rem;margin-top:0.25rem;">${escapeHtml(expr.evidenceNote)}</p>
                </div>
              `;
            })
            .join("")}
        </div>
      </section>
    </div>
  `;
}
