# ATOMIC

**Small actions. Compounding change.**

ATOMIC is an AI-powered personal lifestyle operating system — not a habit
checklist. Instead of asking "did you do it?", ATOMIC asks *why didn't it
happen*, finds the smallest version you can still do, and learns your own
patterns from your own data.

> Inspired by the general idea that small behaviours compound over time.
> Not affiliated with, and does not reproduce content from, any book on the
> subject.

Built on top of a minimal React + Vite habit-tracking scaffold — the
original add/check-off/delete/persist functionality still works exactly as
it did, now inside a much larger product.

## Run locally

```bash
npm install
npm run dev
```

Open the URL Vite prints (usually `http://localhost:5173`).

## Build for production

```bash
npm run build
```

Outputs a static site to `dist/` — deployable to Vercel with zero
configuration (no server, no environment variables, no backend).

## What's in it

- **Atomic habits** — daily / weekdays / N-times-a-week frequency, preferred
  time, difficulty, habit stacking.
- **Atomic Minimum** — every habit has four honest sizes (Normal / Busy / Low
  energy / Emergency), so a full miss is never the only option.
- **Habit Autopsy** — record *why* a habit was missed, and see the patterns
  ATOMIC finds in your own history (with sample sizes shown, never
  fabricated).
- **Lifestyle tracking** — sleep, mood, stress, exercise, screen time,
  hydration, focus, nap — all optional, logged in ~15 seconds.
- **Reduction tracking** — for things you want less of (smoking, vaping,
  screen time, etc.), framed as progress against your own baseline, never as
  judgment.
- **AI Habit Builder** — turn a vague goal ("I want to sleep better") into
  concrete, schedulable habits. A deterministic recommendation engine — no
  external API calls, no fabricated "AI".
- **Lifestyle Correlation Engine** — associations between lifestyle and habit
  completion (e.g. sleep → next-day completion), always with the underlying
  observations shown, always "associated with", never "causes".
- **Recovery Mode** — when a routine slips, ATOMIC suggests the smallest
  possible comeback plan instead of scolding a broken streak.
- **Do It Now** — one decisive suggestion for right now, based on time of day,
  energy mode, and habit health.
- **Atomic Score & Weekly Reflection** — a personal consistency indicator
  (not a medical score) and a weekly summary built entirely from stored data.
- **Challenges** — local, honest about the lack of a backend: friends log
  their own progress on the same device or report in over a message.

## Data & privacy

Everything is stored in `localStorage`, namespaced under `atomic:v1:*`. There
is no server, no account, and no data leaves your browser. Use **Profile →
Export my data** to back up or move your data, and **Profile → Explore with
sample data** to see every feature with 30 days of realistic, clearly-labelled
sample data before you've built up your own history.

The original scaffold's `habit-tracker:habits` key is automatically migrated
into the new format the first time ATOMIC loads in a browser that already had
data in it.

## Architecture

- **React 18 + Vite**, plain JavaScript, no UI framework beyond hand-rolled
  CSS design tokens (see `src/styles.css`).
- **No router dependency** — a ~30-line hash router (`src/lib/router.js`).
- **Business logic lives outside React** — see `src/lib/analytics/*.js`, all
  pure functions that take data and return numbers, so they're easy to reason
  about and keep honest.
- **`src/store/AtomicContext.jsx`** is the single source of truth: loads from
  `localStorage` on start, persists on every change, exposes actions to every
  page via a React context.
