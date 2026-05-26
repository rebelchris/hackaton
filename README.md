# Dev Time Machine

> Explore the evolution of developer trends. Powered by the daily.dev Public API.

Dev Time Machine turns the daily.dev archive into an interactive narrative.
Pick a topic — get a data-driven timeline, milestones, sentiment shifts,
adjacent technologies, and predictions, all derived from the article data
itself. **No external AI services.** Every insight comes from the data.

Built for the daily.dev hackathon.

---

## Quick start

```bash
npm install
npm run dev
```

Open http://localhost:3000 and paste your daily.dev personal access token
into the key prompt. Get a token from your daily.dev account → API.

### How the key is handled

- Stored only in the current tab's `sessionStorage` — **never** in a cookie
  or on our server.
- Attached as the `x-dailydev-key` header on the explicit `/api/*` fetches
  the client makes.
- Gone the moment you close the tab. A "clear" button in the nav drops it
  immediately.

This means there's nothing to exfiltrate via a cookie attack, and no
persistent storage for someone with later device access to find.

### Demo mode (no key required)

```bash
echo "USE_MOCK_DATA=1" >> .env.local
npm run dev
```

Mock mode generates realistic trend curves for the major topics
(AI agents, React, Rust, Kubernetes, etc.) so the entire app stays
fully interactive without hitting the network. It's also the fallback
when the API errors out — your demo never breaks.

### Local-dev shortcut

For convenience, `DAILYDEV_API_KEY` in `.env.local` is still honored as a
server-side fallback when no header is present. Useful when you're hacking
on the lib without touching the gate.

---

## What's inside

### Pages

| Route | What it does |
|---|---|
| `/` | Animated landing page with hero, featured stories, floating data cards |
| `/explore` | Topic search + curated suggestions + trending from daily.dev |
| `/timeline/[topic]` | Full trend snapshot: volume chart, sentiment line, milestone cards, insights, predictions, mood index, shareable PNG card, recent reads |
| `/compare?a=…&b=…` | Two-topic showdown with verdict, side-by-side stats, overlaid chart |
| `/capsule/[year]` | Immersive year view with animated intro overlay, top tech, debates, top reads |

### Public API

| Endpoint | Purpose |
|---|---|
| `GET /api/trends` | Aggregated trending topics from daily.dev |
| `GET /api/timeline?topic=…` | Full `TrendSnapshot` for a topic |
| `GET /api/analyze?topic=…` | Just the insights + predictions (no article list) |
| `GET /api/compare?a=…&b=…` | Side-by-side comparison result |

### Analysis engine (`lib/analyze.ts`)

Fully deterministic, no external calls:

- **Sentiment** — compact positive/negative lexicon plus title-pattern boosters (e.g. "death of X" → negative, "rise of X" → positive). Scores normalize to `-1..1`.
- **Volume** — month-bucketed counts with gap-filling.
- **Milestones** — spikes where current-month volume exceeds the trailing 6-month rolling baseline by ≥1.6×. Top 4 by spike, spaced ≥4 months apart.
- **Velocity / acceleration** — last-90-day articles/month and percentage change vs the prior 90 days.
- **Mood index** — derived from sentiment × acceleration: euphoric / bullish / neutral / skeptical / burned-out.
- **Keywords** — TF-style co-occurrence on titles + tags, with topic stopwords filtered out.
- **Insights** — templated narrative built from the metrics; tone reflects trajectory, sentiment, latest milestone, and adjacent tech.
- **Predictions** — derived from sign + magnitude of acceleration and sentiment.
- **Comparison verdict** — weighted score (velocity + sentiment + acceleration), with the winner described in plain English.

### daily.dev API client (`lib/dailydev.ts`)

- GraphQL POSTs to `https://api.daily.dev/graphql` with bearer token auth.
- Accepts a per-request `apiKey` — extracted from the `x-dailydev-key`
  header in API routes, so the key never leaves request scope.
- Retry with exponential backoff on `429` / network failures.
- In-memory TTL cache (`lib/cache.ts`) shared across requests during a server runtime.
- Falls back to `lib/mock.ts` automatically on error — your demo always renders.

---

## Tech

- Next.js 15 (App Router, RSC, server actions on demand)
- React 19 + TypeScript (strict)
- Tailwind CSS v3 + shadcn-style primitives
- Framer Motion for transitions
- Recharts for timelines + comparisons
- `cmdk` for the command palette (⌘K)
- `html-to-image` for one-click PNG export

No Postgres, no Prisma, no external AI. The whole app deploys to Vercel
as a single Next.js project.

---

## File layout

```
app/
  page.tsx                  hero landing
  explore/                  topic search + suggestions
  timeline/[topic]/         the main trend story
  compare/                  head-to-head mode
  capsule/[year]/           immersive year view
  api/                      JSON endpoints
components/
  ui/                       button, card, input, badge
  site-nav.tsx              top nav + ⌘K trigger
  command-palette.tsx       cmdk-powered global search
  animated-timeline-bg.tsx  hero SVG bg
  floating-cards.tsx        hero stat cards
  timeline-chart.tsx        volume + sentiment charts
  milestone-card.tsx        animated milestone tile
  insight-panel.tsx         insights + predictions
  share-card.tsx            exportable PNG share card
  comparison-chart.tsx      compare-mode chart
  mood-index.tsx            developer mood meter
lib/
  dailydev.ts               daily.dev GraphQL client
  cache.ts                  TTL cache
  mock.ts                   realistic mock fallback
  analyze.ts                deterministic insights engine
  topics.ts                 curated topic list
  utils.ts                  tiny helpers
types/
  index.ts                  shared types
```

---

## Deploy to Vercel

1. Push to GitHub.
2. Import the repo in Vercel.
3. Set `DAILYDEV_API_KEY` in project env vars (or `USE_MOCK_DATA=1` to skip).
4. Deploy.

---

## Keyboard shortcuts

| Key | Action |
|---|---|
| ⌘K / Ctrl+K | Command palette |
| ESC | Close palette |

---

## Why no external AI?

The hackathon brief said use the daily.dev API only — so every "AI-ish"
insight here is built from the article data itself. The narrative comes
from real signals (volume, sentiment lexicon, spikes vs baseline,
co-occurring keywords), not from a model that re-hallucinates them.
It's fast, free to run, and the conclusions are auditable.
