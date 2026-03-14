import type { DecisionRecord } from "@/types";
import { SEED_DECISIONS } from "@/lib/seed-data";

/** When NEXT_PUBLIC_BYPASS_AUTH=true, app uses this user + mock data (no Supabase). */
export const DEMO_USER_ID = "bypass-demo-user";

export function isBypassAuth(): boolean {
  return process.env.NEXT_PUBLIC_BYPASS_AUTH === "true";
}

const now = new Date();
const iso = now.toISOString();

// Stable UUIDs so URLs look like real decision IDs
const MOCK_IDS = [
  "a3f2b1c0-4d5e-4f6a-9b8c-1e2d3c4b5a60",
  "b4e3c2d1-5e6f-4a7b-0c9d-2f3e4d5c6b71",
  "c5f4d3e2-6f7a-4b8c-1d0e-3a4f5e6d7c82",
  "d6a5e4f3-7a8b-4c9d-2e1f-4b5a6f7e8d93",
  "e7b6f5a4-8b9c-4d0e-3f2a-5c6b7a8f9ea4",
  "f8c7a6b5-9c0d-4e1f-4a3b-6d7c8b9a0fb5",
  "a9d8b7c6-0d1e-4f2a-5b4c-7e8d9c0b1ac6",
  "b0e9c8d7-1e2f-4a3b-6c5d-8f9e0d1c2bd7",
];

/** Mock decision records built from seed data for bypass mode. */
export const MOCK_DECISION_RECORDS: DecisionRecord[] = SEED_DECISIONS.map((seed, i) => ({
  id: MOCK_IDS[i]!,
  user_id: DEMO_USER_ID,
  problem_statement: seed.problem_statement,
  domain: seed.domain,
  constraints: seed.constraints,
  risk_tolerance: seed.risk_tolerance,
  options: seed.options,
  criteria: seed.criteria,
  result: seed.result,
  share_token: null,
  created_at: iso,
  updated_at: iso,
}));
