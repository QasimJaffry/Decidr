# Decidr

**Structured Decision Intelligence Platform** — Convert qualitative decisions into weighted evaluation matrices with explainable AI reasoning.

[![Next.js](https://img.shields.io/badge/Next.js-15-black?logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.6-blue?logo=typescript)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.4-38bdf8?logo=tailwind-css)](https://tailwindcss.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

---

## Overview

Decidr is a production-grade SaaS that helps you make better decisions by:

- **Structuring** fuzzy choices into options and weighted criteria
- **Scoring** each option with AI (structured JSON, no black boxes)
- **Computing** deterministic rankings, risk levels, and confidence scores
- **Explaining** every result with an AI reasoning trace
- **Comparing** decisions side-by-side and sharing them via public links

Not a chat app — a structured decision engine.

---

## Features

| Feature | Description |
|---------|-------------|
| **Multi-step wizard** | Describe in plain text or build step-by-step: problem → options → criteria → weights |
| **AI extraction** | Paste your dilemma; AI extracts options and criteria |
| **Weighted scoring** | AI scores each option per criterion (0–100); backend computes weighted totals |
| **Results dashboard** | Ranked table, bar chart, radar chart, score heatmap, risk & confidence |
| **What-if simulation** | Adjust weights and recompute locally — no AI call |
| **AI reasoning trace** | Expandable step-by-step explanation for every score |
| **Comparison mode** | Side-by-side decision comparison with delta visualization |
| **Share & export** | Public read-only links; PDF export via print |
| **Auth** | Email/password (Supabase) or demo mode (no signup) |
| **Responsive** | Mobile-first with hamburger nav, scrollable tables, touch-friendly charts |

---

## Tech Stack

| Layer | Stack |
|-------|-------|
| **Frontend** | Next.js 15 (App Router), React 18, TypeScript, Tailwind CSS, shadcn/ui, Recharts |
| **Backend** | Next.js API routes, Supabase (PostgreSQL), Stripe (test mode) |
| **AI** | OpenAI API (GPT-4o-mini) — structured JSON output only |
| **Deploy** | Vercel, Supabase hosted |

---

## Quick Start

### Prerequisites

- Node.js 18+
- npm or pnpm

### 1. Clone & install

```bash
git clone https://github.com/your-username/decidr.git
cd decidr
npm install
```

### 2. Environment variables

```bash
cp .env.example .env.local
```

Edit `.env.local`:

| Variable | Required | Description |
|----------|----------|-------------|
| `NEXT_PUBLIC_DEMO_MODE` | No | `true` = demo mode (no Supabase, mock data). Set `false` for full auth. |
| `NEXT_PUBLIC_SUPABASE_URL` | Yes* | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Yes* | Supabase anon key |
| `SUPABASE_SERVICE_ROLE_KEY` | Yes* | Supabase service role (server-only) |
| `OPENAI_API_KEY` | Yes** | OpenAI API key for extract & evaluate |
| `NEXT_PUBLIC_APP_URL` | No | App URL (default: `http://localhost:3000`) |
| `STRIPE_*` | No | Stripe keys for billing (optional) |

\* Not needed when `NEXT_PUBLIC_DEMO_MODE=true`  
\** App uses default criteria/scores if missing; AI features require it

### 3. Run locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). In demo mode, click **Try demo** to use mock data without signup.

### 4. Database (full auth)

When using Supabase auth:

1. Create a Supabase project
2. Run the migration: `supabase/migrations/001_initial.sql`
3. Enable Email auth in Supabase Dashboard
4. Add redirect URL: `https://your-domain/auth/callback` (and `/reset-password` for forgot-password)

---

## Project Structure

```
decidr/
├── app/
│   ├── (app)/          # Authenticated app (dashboard, decisions, compare)
│   ├── (auth)/         # Login, signup, forgot/reset password
│   ├── api/            # API routes (decisions, evaluate, usage, health, etc.)
│   ├── d/[token]/      # Public shared decision view
│   └── page.tsx        # Landing page
├── components/         # UI components (shadcn, app-nav, charts, etc.)
├── lib/
│   ├── services/       # AI orchestration, scoring engine
│   ├── repositories/   # DB queries (decisions, usage)
│   ├── supabase/       # Supabase client (server + browser)
│   └── demo.ts         # Demo mode helpers
├── supabase/migrations/
├── types/
└── middleware.ts       # Auth, rate limiting
```

---

## Architecture

```
┌─────────────────────────────────────────────────────────────────────────┐
│                           Next.js (App Router)                           │
├─────────────────────────────────────────────────────────────────────────┤
│  Frontend (React/TS)     │  API Routes           │  Server Components    │
│  - Dashboard             │  /api/decisions       │  - Auth (Supabase)    │
│  - Decision Wizard        │  /api/decisions/     │  - Repositories       │
│  - Results (charts,       │    evaluate           │  - Scoring engine     │
│    heatmap, what-if)      │  /api/usage          │  - AI orchestration   │
│  - Compare / Share        │  /api/health         │                        │
├─────────────────────────────────────────────────────────────────────────┤
│  Supabase (PostgreSQL)   │  Stripe (test)       │  OpenAI API           │
│  - decisions, usage,     │  - Subscriptions     │  - Structured JSON    │
│    subscriptions          │  - Webhooks          │    (criteria, scores) │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## AI Orchestration

1. **Extract** — User pastes a description; AI returns `problemStatement`, `domain`, `options`, `criteria`, `constraints` (JSON only).
2. **Criteria** — User defines or AI generates criteria with weights (normalized to 100%).
3. **Score** — Single AI call: model returns `optionScores[]` — each option has `scores[]` per criterion (0–100) plus `reasoningTrace`. Response format: **JSON only** (no free text).
4. **Backend** — Scoring engine normalizes weights, computes weighted totals, builds ranking, derives risk and confidence deterministically.

---

## Scoring Algorithm

- **Weighted score** for option \(o\):  
  \(\sum_{c} (w_c / W) \cdot (s_{o,c} / 100)\)  
  where \(w_c\) = criterion weight, \(W\) = sum of weights, \(s_{o,c}\) = raw score 0–100.

- **Risk** — `classifyRisk(riskTolerance, scoreVariance, topScore, secondScore)`: uses variance and gap between top two; low tolerance or tight cluster → higher risk.

- **Confidence** — Convex combination of (1) score spread factor, (2) criteria coverage, (3) AI-reported certainty.

- **Maturity score (0–100)** — Combines criteria count, option count, weight balance, and confidence.

---

## Deployment

### Vercel

1. Connect your GitHub repo to Vercel
2. Add env vars from `.env.example`
3. Deploy

### Supabase

1. Create project
2. Run `supabase/migrations/001_initial.sql`
3. Enable Email auth
4. Add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` to Vercel

### Stripe (optional)

1. Create product/price for Pro plan
2. Webhook: `https://your-app.vercel.app/api/webhooks/stripe`
3. Events: `customer.subscription.updated`, `customer.subscription.deleted`

---

## Trade-offs

| Area | Choice | Rationale |
|------|--------|-----------|
| AI output | Strict JSON | Avoids parsing drift; easier to validate and audit |
| Scoring | Server-side only | Deterministic, reproducible; no client tampering |
| Rate limit | In-memory per process | Simple; for multi-instance use Redis or Upstash |
| Demo mode | Cookie-based | No Supabase needed; good for quick tryouts |

---

## Security

- Supabase RLS: users see only their own `decisions` and `usage`; shared view only via `share_token`
- API routes use server `createClient()` — JWT validated; no anon bypass for mutations
- Stripe webhook signature verification
- Env: `OPENAI_API_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `STRIPE_SECRET_KEY` server-only

---

## License

MIT.
