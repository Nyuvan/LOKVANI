# Agent Instructions

## Product constraints
- Preserve LOKVANI as a Hindi–English contextual learning resource, not a generic translation app or chatbot.
- Keep the five primary destinations: Explore, My Collection, Practice, Learning Hub, and About & Sources.
- Keep the application client-side and local-first. Do not add a backend, account system, paid API, or major framework without explicit approval.
- Treat dataset evidence labels and limitations as product-critical. Do not upgrade an entry's evidence status or invent citations. Entries carry `reviewStatus`; do not set `human-reviewed` (or add `sources`) without a real, named basis recorded in the entry. Universal/frequency claims are detected by dataset validation (`scripts/claimCheck.js`, shared with tests) across entries, scenarios and atlas text — scope or remove them, or explicitly acknowledge the exact field as pending human review in claimCheck.js + AUDIT.md §4 (acknowledged claims print as validator warnings; unacknowledged ones fail). `reviewStatus` is mandatory and must be valid on every entry.

## Engineering constraints
- Use the existing Vite + vanilla JavaScript ES modules + CSS + JSON stack.
- Prefer small feature-owned modules under `src/features/`; shared UI belongs in `src/components/`, browser services in `src/js/`, and content in `src/data/`.
- Escape user- or data-derived strings before inserting them into HTML templates.
- Respect `prefers-reduced-motion`; keep animation scoped to the active view.
- Preserve local-storage compatibility unless a migration is explicitly implemented and tested.
- Do not add dependencies for functionality available in the platform or current stack.

## Required verification
- Run `npm run validate:data` and `npm test` after relevant changes.
- Run `npm run build` when dependencies are installed.
- Report commands that could not run and why. Never claim a build or browser QA passed without evidence.
