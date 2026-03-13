import { NextRequest, NextResponse } from "next/server";
import { getDecisionsByUserId, createDecision } from "@/lib/repositories/decisions";
import { incrementUsage } from "@/lib/repositories/usage";
import { getCurrentUser } from "@/lib/auth";
import type { AIEvaluationResult } from "@/types";

export async function GET() {
  const { data: { user } } = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const decisions = await getDecisionsByUserId(user.id);
  return NextResponse.json(decisions);
}

export async function POST(request: NextRequest) {
  const { data: { user } } = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json();
  const {
    problem_statement,
    domain,
    constraints,
    risk_tolerance,
    options,
    criteria,
    result,
  } = body;

  if (!problem_statement || !options?.length || !criteria?.length || !result) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }

  const record = await createDecision(user.id, {
    problem_statement,
    domain: domain ?? "general",
    constraints: constraints ?? null,
    risk_tolerance: risk_tolerance ?? 50,
    options,
    criteria,
    result: result as AIEvaluationResult,
  });

  await incrementUsage(user.id);

  return NextResponse.json(record);
}
