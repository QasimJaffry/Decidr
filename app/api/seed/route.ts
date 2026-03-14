import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { createDecision } from "@/lib/repositories/decisions";
import { SEED_DECISIONS } from "@/lib/seed-data";

/**
 * POST /api/seed — Insert demo decisions for the current user.
 * Only allowed in development or when NEXT_PUBLIC_ALLOW_SEED=true (e.g. for screenshot flows).
 * Does not increment usage so demo data doesn't consume the free tier.
 */
export async function POST(request: Request) {
  const allowSeed =
    process.env.NODE_ENV === "development" ||
    process.env.NEXT_PUBLIC_ALLOW_SEED === "true";
  if (!allowSeed) {
    return NextResponse.json({ error: "Seed not allowed in this environment" }, { status: 403 });
  }

  const { data: { user } } = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Insert order: CRM and Offsite last so they appear first on dashboard (screenshot-friendly)
  const created: string[] = [];
  const ordered = [
    SEED_DECISIONS[1],
    SEED_DECISIONS[2],
    SEED_DECISIONS[4],
    SEED_DECISIONS[5],
    SEED_DECISIONS[6],
    SEED_DECISIONS[7],
    SEED_DECISIONS[3], // Offsite
    SEED_DECISIONS[0], // CRM
  ];
  for (const payload of ordered) {
    const record = await createDecision(user.id, {
      problem_statement: payload.problem_statement,
      domain: payload.domain,
      constraints: payload.constraints,
      risk_tolerance: payload.risk_tolerance,
      options: payload.options,
      criteria: payload.criteria,
      result: payload.result,
    });
    created.push(record.id);
  }

  return NextResponse.json({ ok: true, count: created.length, ids: created });
}
