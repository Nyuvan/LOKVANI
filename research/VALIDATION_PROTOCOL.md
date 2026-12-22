# LOKVANI Validation Protocol — Real-World Linguistic Validation

**Status: framework only. No participants have been recruited, no reviews have
been collected, and all 38 entries remain `reviewStatus: "pending-human-review"`.**
Nothing in this document claims that any entry has been validated.

## 1. Purpose

LOKVANI's dataset (38 entries) was written and audited computationally, but it has
never been checked against real speakers. This protocol describes how a beginner
can run a small, honest validation study: fluent-speaker review of the entries
plus a separate learner usability test. The goal is not to "prove" the dataset
correct — it is to find out where it is wrong, incomplete, or overclaimed, and to
record that accurately.

Related documents:

- `PARTICIPANT_CONSENT.md` — consent text to use before anyone takes part
- `SPEAKER_REVIEW_TEMPLATE.md` — the per-expression review form
- `LEARNER_TEST_PROTOCOL.md` — the learner usability test (separate study)
- `EVIDENCE_REGISTER.md` — the living log of evidence and review outcomes
- `../AUDIT.md` — the pre-existing audit; §4 is the queue of claims this
  protocol exists to resolve

## 2. Research-integrity rules (non-negotiable)

- **Never invent participants, interviews, quotations, or citations.** If a
  review did not happen, the register says "none recorded".
- **Never treat AI-generated examples as observed speech.** Example dialogues in
  the dataset are illustrative teaching examples, labelled as such.
- **Never treat one speaker as representative of a region, age group, or
  community.** Record what *this participant* said, in their context.
- **Never convert a reviewer's opinion into a universal fact.** "Participant P2
  (Delhi-raised, uses Hindi daily at home) found this natural with friends" is
  evidence. "This is natural across North India" is not, unless sources exist —
  and even then it must be cited to the source, not to the participant.
- **Keep three kinds of evidence separate at all times:** (a) published
  references, (b) consented speaker observations, (c) illustrative examples.
  They are recorded in separate columns of `EVIDENCE_REGISTER.md`.
- **A reviewer may mark "Incorrect" or "Cannot assess".** Nobody is asked to
  approve. Disagreement is a finding, not a problem to hide.
- **Do not mark any entry `human-reviewed`** (or change its dataset status at
  all) until the migration steps in §9 have been followed and approved.

## 3. Step 0 — Teacher approval gate (do this first)

**Do not recruit anyone until §3 is complete.** Before approaching participants:

- [ ] Show this protocol, `PARTICIPANT_CONSENT.md`, and the review template to
      your teacher/supervisor and get approval in whatever form your school
      requires (signature, email, form). File the approval with the study notes.
- [ ] Ask specifically: does your school require an ethics-of-research form for
      student projects involving adult volunteers? Does it restrict recruiting
      students/staff, recording audio, or storing participant data?
- [ ] Confirm where completed forms will be kept (e.g. a named folder only you
      and your teacher can access) and for how long.
- [ ] Confirm the consent text names a real contact for questions/withdrawal.

This project has **no institutional ethics approval** and must never claim any.
Teacher approval for a classroom project is a school requirement, not ethics
board approval — do not describe it as such anywhere.

## 4. Who to recruit (participants)

Aim for a small, varied **convenience sample** — people you can reach through
your teacher, community, or family networks, who freely consent. A realistic
first round:

- **4–6 fluent adult Hindi speakers** (18+), ideally mixing:
  - Hindi-dominant speakers who use Hindi daily at home/family,
  - Hindi–English bilinguals who code-switch at work/study,
  - younger adults (students/early-career) familiar with college slang,
  - older adults who can judge respectful/formal usage with elders.
- Each expression should be reviewed by **at least 2 speakers**; 3 is better for
  the flagged/high-risk entries in `AUDIT.md` §4. Recruiting 5–6 people makes
  2–3 reviews per expression feasible in short sessions.
- Record only coarse background the participant volunteers: languages used
  daily, and optionally broad region raised in / living in now. No names in the
  dataset of findings — use IDs (`P1`, `P2`, …).

**Sampling limitations (write these in any report):** this is a small
convenience sample. It does **not** represent Bihar, any Indian state, "Hindi
speakers", or any age group. Volunteers recruited through one network will skew
similar in education and setting. Findings are "what these participants said",
usable to fix or qualify specific entries, never to generalise to a population.

## 5. Session protocol (per participant, 45–60 minutes, written preferred)

Use the **same neutral script** for everyone. Do not hint at the "expected"
answer. Written responses are the default; audio only with explicit permission
(see consent form) and only if you can store it securely.

1. **Consent first.** Read/give `PARTICIPANT_CONSENT.md`, answer questions, get
   signature (or recorded verbal agreement if your teacher approves that). Give
   them a copy.
2. **Background (2 minutes).** Languages used daily; contexts (home, work,
   college). Optional broad region. Nothing else personal.
3. **Unprimed production (before showing any entry).** For each target meaning,
   ask neutrally: *"How would you say to a close friend that you understood /
   that you'll manage somehow / …?"* using the prompts in
   `SPEAKER_REVIEW_TEMPLATE.md` §A. Record their wording verbatim. This
   prevents the dataset from anchoring their judgement.
4. **Entry review.** Now show each entry one at a time and complete one
   `SPEAKER_REVIEW_TEMPLATE.md` per expression with them: script,
   transliteration, literal/contextual meaning, naturalness, tone/register,
   situational fit, code-switching, regional/generational claims, and the
   four-way verdict (Correct / Correct with qualifications / Incorrect /
   Cannot assess).
5. **Close.** Ask: *"Was anything unclear or uncomfortable? Is there anything
   about how people actually speak that this entry misses?"* Thank them;
   remind them they can withdraw their data later via the contact on the form.

Pace: **8–10 expressions per session maximum.** Reviewing more causes fatigue
and rushed answers. A participant may review the same expression in only one
session (no repeat priming).

## 6. Pilot first, then a small first batch

- **Pilot (do this first):** 4 expressions × 2 participants. Suggested pilot
  set — one core documented (`accha`), one grammar-pattern entry
  (`zara-batana`), one sourced slang (`slang-jugaad`), one flagged high-risk
  (`slang-abe`). Purpose: test whether the template and timing work. Fix the
  *template*, then discard pilot data or keep it only if consent covered it.
- **First real batch: 10 expressions**, mixing core entries, slang, and
  `AUDIT.md` §4-flagged claims. Validate those first; do not attempt all 38 at
  once.
- Only after the first batch is analysed and corrections are agreed should
  further batches be scheduled.

## 7. Recording findings

- One row per reviewed expression in `EVIDENCE_REGISTER.md`: date, participant
  IDs, verdicts, qualifications in the participant's own words (short quotes
  only with consent), and the agreed dataset action.
- Keep original completed templates (paper/scans) in the secure folder from
  §3. The register summarises; it does not replace the originals.
- Transcribe verbatim wording exactly, including hesitations that matter
  ("people my age wouldn't say this"). Do not tidy participant language into
  dataset claims.

## 8. Handling disagreement

- **Never average away disagreement and never vote.** If P1 says "fine with
  friends" and P2 says "rude even with friends", record both, verbatim context
  included.
- Likely resolutions, in order: (1) the entry needs a qualification (register,
  relationship, or scope note narrowed); (2) the entry needs correction;
  (3) evidence is insufficient — keep `pending-human-review` and record why.
- If two reviewers disagree on a regional/generational claim, the claim is
  **unsupported** until a published source exists. Soften or remove it; do not
  pick the reviewer you prefer.
- Note disagreements in the register's "Disagreement / resolution" column so a
  future reader can see the reasoning, not just the outcome.

## 9. Review-status integrity — schema proposal (NOT implemented)

Current schema (implemented): `reviewStatus` is mandatory and one of
`pending-human-review` | `human-reviewed`. The UI shows the pending-review note
only for `pending-human-review`. This binary cannot express "reviewed but
qualified", "needs correction", or "not enough evidence" — yet those are the
honest outcomes a real review will often produce.

**Recommendation: do not extend the schema yet.** Stage 1 (now): reviews live
only in `research/` documents and `EVIDENCE_REGISTER.md`; the dataset is
unchanged. Stage 2 (only after real reviews exist): propose this additive
extension for explicit approval before any migration:

- `reviewStatus`: add `reviewed-with-qualifications`, `needs-correction`,
  `insufficient-evidence` (keeping the two existing values).
- Optional provenance, recorded in the register (not the dataset): reviewer
  count, date(s), protocol version, register row reference.
- Migration checklist if approved: validator enum (`scripts/validate-data.js`),
  UI pending-note condition (`src/components/expressionCard.js` — currently
  `=== "pending-human-review"`, would need to cover the non-accepted states),
  evidence tests (`tests/evidence.test.js` accepts the allowed set), About page
  wording, `AUDIT.md`, and this protocol. No entry changes status without a
  register row backing it.

Until Stage 2 is approved and implemented, **no entry may be edited to claim
human review**, and `human-reviewed` must not be used.

## 10. Limitations to state in any write-up

Copy/adapt this paragraph honestly:

> LOKVANI's entries were reviewed by [N] consenting adult Hindi speakers
> recruited by convenience sampling through [channel], of whom [setup]. This
> sample does not represent any region or population. Speaker observations are
> reported as individual judgements in context, kept separate from published
> references and from the dataset's illustrative examples. Entries not listed
> in the evidence register remain pending human review.

## 11. Beginner's checklist

- [ ] Teacher approval obtained and filed (§3) — **before** recruitment
- [ ] Consent form names a real contact; copies given to participants
- [ ] 4–6 adult fluent speakers recruited; IDs assigned (P1…)
- [ ] Pilot: 4 expressions × 2 participants; template fixed
- [ ] First batch: 10 expressions, ≥2 reviewers each, ≤10 per session
- [ ] Every session: consent → background → unprimed production → entry review
- [ ] Findings entered in `EVIDENCE_REGISTER.md` the same day
- [ ] Disagreements recorded with both sides verbatim
- [ ] No dataset status changes until §9 Stage 2 is approved
