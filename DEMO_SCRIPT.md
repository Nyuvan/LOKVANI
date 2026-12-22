# LOKVANI — 5-Minute Demonstration Script

**Total: ~5 minutes.** Timings are guides; the bracketed times accumulate to
5:00. Practise once beforehand. If anything fails live, use the Recovery notes
— do not improvise new claims.

## Before you start (2 minutes, not timed)

- [ ] Run `npm ci && npm run build`, then `npm run preview -- --port 4173 --strictPort` and open http://localhost:4173 in the browser you'll present from (same machine/screen).
- [ ] Open a **fresh/incognito window** so localStorage starts empty (honest "new learner" state), window maximised. If the projector text is small, browser zoom 110–125%.
- [ ] Know your exits: **Recover** = reload the page (state persists), or click a nav destination. Hashes work directly: `#explore`, `#collection`, `#practice`, `#learn`, `#about`.
- [ ] If you'll show audio: test Listen once on *this* machine. If no Hindi voice speaks, say the fallback line in §3 and move on — don't debug live.

## Minute 0:00–0:40 — The problem and the idea

*Stay on Explore (default landing).*

> "Dictionaries translate शब्दशः — word for word. But अच्छा doesn't usually
> mean 'good'. It means 'okay', 'I see', or 'wait, really?' — depending on
> tone, relationship, and timing. LOKVANI is a small atlas of everyday
> Hindi–Hinglish built around exactly that: *meaning in context*. 38
> expressions, no account, no server — everything runs in the browser."

## 0:40–2:10 — Explore: find and understand one expression

1. In search, type `accha`. Say: "Search works in Hindi, transliteration,
   English, or intent."
2. Click **Inspect** on अच्छा. Walk the panel top-down, briefly:
   - Literal words "Good" vs **In conversation**: "Okay / I see / Really?"
   - Communicative job, then **Listen (Hindi)** — *if it speaks, let it play,
     then Stop during a second play to show the Stop control. If no voice:
     "On this machine there's no Hindi voice installed, so it shows the
     transliteration fallback — it's honest about being browser
     text-to-speech, not a recording."*
   - Tone & register, When to use / **When not to use** (elders/formal),
     Common misunderstandings, **Same job, different fit** alternatives,
     Same-expression register comparisons (click `formal` tab), Hindi–English
     Mixing note.
3. Scroll to **Source & Evidence Note**. Say the honesty line verbatim-ish:
   *"Notice this says 'pending human review'. Every entry does — none of the
   38 has been validated by speakers yet. One names a published grammar;
   others are labelled documented or illustrative. The site tells you which
   is which instead of pretending."*

## 2:10–2:50 — Save it (Collection)

- Click **Save to Collection** in the detail toolbar → badge updates.
- Go to **My Collection**: type a short note in the personal-note box
  ("use with friends only" is a good demo note). Say: "Saved items and notes
  live only in this browser's local storage. Reload and they're still here."
- *(Optional, 10s)* reload the page to prove persistence.

## 2:50–4:00 — Practice: contextual choice, not translation

1. Back in Explore detail, click **Practice this expression** (or Practice in
   nav). Say: "Practice is built from the same entries — one scheduler feeds
   everything."
2. Switch to **Situation Practice**. Read the scenario aloud. Click one
   option (any). Read the feedback: why it fits/doesn't fit in register and
   intent. Say: *"The feedback is generated from each entry's recorded
   when-to-use guidance — and scenarios are labelled illustrative, not
   observed speech."*
3. If time: answer one more; note a miss returns for revision.

## 4:00–4:40 — Learning Hub: honest progress

- Open **Learning Hub**. Point at: attempts/accuracy counters, "due for
  revision" list, pathways (Everyday, Academic…), and the empty-state honesty
  ("Nothing is tracked until you actually practise — no invented trends").
- Say: *"Mastery here is conservative: 3+ attempts, most recent correct, and
  a review interval of 7+ days. You can't fake it by answering once."*

## 4:40–5:00 — Close: credibility is the feature

- Open **About & Sources** briefly. Close with:
  > "LOKVANI's claim is modest: a working contextual-learning tool whose
  > evidence is labelled entry by entry, validated by automated checks, and
  > honestly marked as pending human review. The next step — already
  > documented in `research/` — is fluent-speaker validation and learner
  > testing, with teacher approval first. I'm happy to take questions."

## Recovery notes

- **Page looks broken / blank:** hard-reload once. If still broken, switch to
  the pre-opened second tab (open Explore in two tabs before presenting).
- **Listen silent:** use the fallback line in §2; the transliteration is the
  teaching aid on that machine.
- **Clicked wrong nav item:** destinations are always in the top bar (or
  **Menu** on narrow screens) — click the right one; state persists.
- **Running long:** cut the register-comparison tab click and the reload
  proof; never cut the Source & Evidence honesty line.
- **Running short:** show the Register filter → `intimate` (isolates अबे, one
  entry) or an atlas theme at the bottom of Explore.
