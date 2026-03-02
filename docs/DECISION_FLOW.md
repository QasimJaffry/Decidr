# What happens when you add a decision

This doc describes the main functionality and what runs under the hood.

## Stack

- **AI**: **OpenAI** (`gpt-4o-mini`) via `OPENAI_API_KEY` in `lib/services/ai.ts`
- **Database**: **Supabase** (auth + `decisions` table)
- **Scoring logic**: Pure JavaScript in `lib/services/scoring.ts` (no AI)

If `OPENAI_API_KEY` is missing, the AI service returns safe defaults (generic options/criteria or placeholder scores) so the app still runs.

---

## Flow 1: “Describe” (paste text → extract)

1. User is on **New decision** → step **Describe**.
2. User pastes a paragraph and clicks **Generate structure**.
3. Frontend calls **`POST /api/decisions/extract`** with `{ description }`.
4. API calls **`extractDecisionFromDescription(description)`** in `lib/services/ai.ts`.
5. **OpenAI** is called with a system prompt to extract:
   - `problemStatement`, `domain`, `options`, `criteria` (with weights), `constraints`
6. Response is parsed and weights normalized to 100%.
7. Frontend receives the JSON and fills the form; user moves to **Context** then **Options** then **Criteria**.

---

## Flow 2: “Generate criteria” (optional)

1. User is on **Criteria & weights** step.
2. User clicks **Generate criteria from problem**.
3. Frontend calls **`POST /api/decisions/extract-criteria`** with `problemStatement`, `domain`, `options`.
4. API calls **`extractCriteria(...)`** in `lib/services/ai.ts`.
5. **OpenAI** returns 3–6 criteria with weights (normalized to 100%).
6. Frontend replaces the criteria list with the result.

---

## Flow 3: Evaluate & save

1. User clicks **Evaluate & save** on the Criteria step.
2. Frontend calls **`POST /api/decisions/evaluate`** with:
   - `problemStatement`, `domain`, `riskTolerance`, `options`, `criteria`
3. **Evaluate API**:
   - Checks usage limit (free plan).
   - Calls **`scoreOptions(problemStatement, domain, options, criteria)`** in `lib/services/ai.ts`.
   - **OpenAI** returns per-option, per-criterion scores (0–100) plus short reasoning and a `reasoningTrace`.
   - Then **`lib/services/scoring`** (no AI):
     - `computeWeightedScores` → weighted total per option
     - `buildRanking` → sort by score
     - `classifyRisk` → low/medium/high from variance and gap
     - `computeConfidence` → 0–1 from spread and AI certainty
     - `computeMaturityScore` → 0–100 from criteria/options/weights
   - Returns one result object with `optionScores`, `ranking`, `riskLevel`, `confidence`, `reasoningTrace`, `criteriaUsed`, `maturityScore`.
4. Frontend then calls **`POST /api/decisions`** with that result plus problem, domain, options, criteria, etc.
5. **Decisions API** checks auth and (for real users) usage, then **`createDecision(userId, payload)`** in `lib/repositories/decisions.ts` **inserts into Supabase** `decisions` table.
6. Frontend redirects to **`/decisions/[id]`** (the new decision’s detail page).

---

## Summary table

| Step              | API / code              | What runs                          |
|-------------------|--------------------------|------------------------------------|
| Describe → extract | `POST /api/decisions/extract` | OpenAI `gpt-4o-mini`              |
| Generate criteria | `POST /api/decisions/extract-criteria` | OpenAI `gpt-4o-mini`     |
| Evaluate & save   | `POST /api/decisions/evaluate` | OpenAI `gpt-4o-mini` + `lib/services/scoring` (JS) |
| Save to DB        | `POST /api/decisions`    | Supabase insert                    |

So: **OpenAI** does extraction and option scoring; **Supabase** stores decisions; **scoring.ts** does all weighted math, ranking, risk, confidence, and maturity.
