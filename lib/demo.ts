import { cache } from "react";
import { cookies } from "next/headers";
import type { DecisionRecord } from "@/types";

/** Minimal user shape used by app (id, email); compatible with Supabase User. */
export interface DemoUser {
  id: string;
  email: string | null;
  app_metadata?: Record<string, unknown>;
  user_metadata?: Record<string, unknown>;
  aud?: string;
  created_at?: string;
  updated_at?: string;
}

export const DEMO_USER_ID = "demo-user-00000000-0000-0000-0000-000000000001";
export const DEMO_COOKIE_NAME = "demo_session";

export function isDemoMode(): boolean {
  return process.env.NEXT_PUBLIC_DEMO_MODE === "true";
}

export function getDemoUser(): DemoUser {
  return {
    id: DEMO_USER_ID,
    email: "demo@decidr.example",
    app_metadata: {},
    user_metadata: {},
    aud: "authenticated",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };
}

const DEMO_DECISIONS: DecisionRecord[] = [
  {
    id: "demo-decision-1",
    user_id: DEMO_USER_ID,
    problem_statement: "Choose a database for the new analytics service",
    domain: "engineering",
    constraints: "Must support time-series, budget under $500/mo",
    risk_tolerance: 40,
    options: [
      { id: "opt-1", name: "PostgreSQL + TimescaleDB", description: "Self-hosted" },
      { id: "opt-2", name: "ClickHouse Cloud", description: "Managed" },
      { id: "opt-3", name: "BigQuery", description: "Serverless" },
    ],
    criteria: [
      { id: "c1", name: "Cost", weight: 35 },
      { id: "c2", name: "Query performance", weight: 40 },
      { id: "c3", name: "Ops burden", weight: 25 },
    ],
    result: {
      optionScores: [
        {
          optionId: "opt-1",
          optionName: "PostgreSQL + TimescaleDB",
          scores: [
            { criterionId: "c1", criterionName: "Cost", score: 75 },
            { criterionId: "c2", criterionName: "Query performance", score: 85 },
            { criterionId: "c3", criterionName: "Ops burden", score: 45 },
          ],
          weightedTotal: 71,
        },
        {
          optionId: "opt-2",
          optionName: "ClickHouse Cloud",
          scores: [
            { criterionId: "c1", criterionName: "Cost", score: 60 },
            { criterionId: "c2", criterionName: "Query performance", score: 95 },
            { criterionId: "c3", criterionName: "Ops burden", score: 90 },
          ],
          weightedTotal: 81,
        },
        {
          optionId: "opt-3",
          optionName: "BigQuery",
          scores: [
            { criterionId: "c1", criterionName: "Cost", score: 50 },
            { criterionId: "c2", criterionName: "Query performance", score: 88 },
            { criterionId: "c3", criterionName: "Ops burden", score: 98 },
          ],
          weightedTotal: 76.1,
        },
      ],
      ranking: [
        { optionId: "opt-2", optionName: "ClickHouse Cloud", rank: 1, weightedScore: 81 },
        { optionId: "opt-3", optionName: "BigQuery", rank: 2, weightedScore: 76.1 },
        { optionId: "opt-1", optionName: "PostgreSQL + TimescaleDB", rank: 3, weightedScore: 71 },
      ],
      riskLevel: "medium",
      confidence: 0.82,
      reasoningTrace: [
        "Cost: PostgreSQL is lowest; BigQuery can spike with volume.",
        "Query performance: ClickHouse excels for analytics; BigQuery and TimescaleDB are strong.",
        "Ops burden: BigQuery and ClickHouse Cloud are managed; TimescaleDB requires more ops.",
      ],
      criteriaUsed: [
        { id: "c1", name: "Cost", weight: 35 },
        { id: "c2", name: "Query performance", weight: 40 },
        { id: "c3", name: "Ops burden", weight: 25 },
      ],
      maturityScore: 78,
    },
    share_token: null,
    created_at: "2025-02-15T10:00:00Z",
    updated_at: "2025-02-15T10:00:00Z",
  },
  {
    id: "demo-decision-2",
    user_id: DEMO_USER_ID,
    problem_statement: "Hire first backend engineer: senior vs mid-level",
    domain: "hiring",
    constraints: "Must ship in 3 months; team of 2 today",
    risk_tolerance: 60,
    options: [
      { id: "opt-a", name: "Senior engineer", description: "1 person, high autonomy" },
      { id: "opt-b", name: "Two mid-level engineers", description: "More capacity" },
    ],
    criteria: [
      { id: "d1", name: "Velocity", weight: 40 },
      { id: "d2", name: "Mentorship", weight: 30 },
      { id: "d3", name: "Cost", weight: 30 },
    ],
    result: {
      optionScores: [
        {
          optionId: "opt-a",
          optionName: "Senior engineer",
          scores: [
            { criterionId: "d1", criterionName: "Velocity", score: 85 },
            { criterionId: "d2", criterionName: "Mentorship", score: 50 },
            { criterionId: "d3", criterionName: "Cost", score: 55 },
          ],
          weightedTotal: 66,
        },
        {
          optionId: "opt-b",
          optionName: "Two mid-level engineers",
          scores: [
            { criterionId: "d1", criterionName: "Velocity", score: 70 },
            { criterionId: "d2", criterionName: "Mentorship", score: 75 },
            { criterionId: "d3", criterionName: "Cost", score: 50 },
          ],
          weightedTotal: 65.5,
        },
      ],
      ranking: [
        { optionId: "opt-a", optionName: "Senior engineer", rank: 1, weightedScore: 66 },
        { optionId: "opt-b", optionName: "Two mid-level engineers", rank: 2, weightedScore: 65.5 },
      ],
      riskLevel: "low",
      confidence: 0.75,
      reasoningTrace: [
        "Senior gives higher velocity and ownership; mid-levels need more guidance.",
        "Two mid-levels improve mentorship and redundancy but coordination cost.",
        "Cost is similar; senior has higher salary but single headcount.",
      ],
      criteriaUsed: [
        { id: "d1", name: "Velocity", weight: 40 },
        { id: "d2", name: "Mentorship", weight: 30 },
        { id: "d3", name: "Cost", weight: 30 },
      ],
      maturityScore: 72,
    },
    share_token: null,
    created_at: "2025-02-20T14:30:00Z",
    updated_at: "2025-02-20T14:30:00Z",
  },
];

export function getDemoDecisions(): DecisionRecord[] {
  return [...DEMO_DECISIONS];
}

export function getDemoDecisionById(id: string): DecisionRecord | null {
  return DEMO_DECISIONS.find((d) => d.id === id) ?? null;
}

export function getDemoUsage(): { decisionsThisMonth: number; limit: number; plan: "free" | "pro" } {
  return {
    decisionsThisMonth: 2,
    limit: 5,
    plan: "free",
  };
}

/** Shared shape for auth (Supabase User has id + email; demo user matches). */
export type AuthUser = { id: string; email: string | null };

/** Use in server components and API routes: returns demo user when in demo mode with cookie, else Supabase user. Cached per request so layout + page only call auth once. */
export const getCurrentUser = cache(async (): Promise<{ data: { user: AuthUser | null } }> => {
  if (!isDemoMode()) {
    const { createClient } = await import("@/lib/supabase/server");
    const supabase = await createClient();
    const { data } = await supabase.auth.getUser();
    return { data: { user: data.user ? { id: data.user.id, email: data.user.email ?? null } : null } };
  }
  const cookieStore = await cookies();
  const demoSession = cookieStore.get(DEMO_COOKIE_NAME)?.value;
  if (demoSession === "1") {
    return { data: { user: getDemoUser() } };
  }
  return { data: { user: null } };
});
