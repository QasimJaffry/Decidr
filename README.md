# Decidr

Decision matrices with an AI helping fill them in. You describe a choice you're stuck on, it pulls out the options and criteria, you set the weights, and a model scores each option against each criterion. The ranking itself is plain arithmetic on the server, not the model's opinion.

Personal project from 2026. Deployed at [decidr-henna.vercel.app](https://decidr-henna.vercel.app/), no real users.

## What it does

- Paste a messy description of a decision, or build it step by step: problem, options, criteria, weights
- The model scores every option per criterion (0 to 100) and returns JSON with a short reasoning note for each score
- The server turns that into a weighted ranking, a risk level and a confidence number, so the same scores always give the same result
- Change the weights afterwards and the ranking updates in the browser without another model call
- Compare two decisions side by side, share a read-only link, or print to PDF
- Email sign-in with Supabase, and Stripe in test mode for a Pro plan

## How the scoring works

Each option's score is the weighted average of its criterion scores, with the weights normalised to 100%.

Risk depends on the risk tolerance you set and the gap between the top two options. If the top two are less than 3 points apart, it's marked high risk even though one of them is technically ahead.

Confidence is 40% how spread out the totals are, 30% how many criteria were covered and 30% how sure the model said it was.

The maths is in `lib/services/scoring.ts`. The model calls are in `lib/services/ai.ts`.

## Stack

Next.js 15 (app router), TypeScript, Tailwind, shadcn/ui and Recharts. Supabase for Postgres, auth and row-level security. Model calls go through OpenRouter (`openrouter/auto` by default, override with `OPENROUTER_MODEL`). Stripe webhooks are signature-checked.

## Run it

```bash
git clone https://github.com/QasimJaffry/Decidr.git
cd Decidr
npm install
cp .env.example .env.local
npm run dev
```

You need at least `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` and `OPENROUTER_API_KEY` in `.env.local`. Run `supabase/migrations/001_initial.sql` on your Supabase project and turn on email auth. Stripe is optional.

More setup notes are in `docs/SUPABASE_SETUP.md` and `docs/VERCEL_DEPLOY.md`.

## Known gaps

- The model's JSON is parsed but not validated against a schema yet. A malformed reply will throw instead of being retried.
- No tests yet.
- Rate limiting is an in-memory counter in the middleware. On Vercel each instance keeps its own count, so it's a speed bump, not a real limit.

## License

MIT
