import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { scoreOptions } from "@/lib/services/ai";
import {
  computeWeightedScores,
  classifyRisk,
  computeConfidence,
  buildRanking,
  computeMaturityScore,
} from "@/lib/services/scoring";
import { z } from "zod";

const body = z.object({
  problemStatement: z.string().trim().min(1).max(500),
  domain: z.enum(["engineering", "startup", "hiring", "general"]).default("general"),
  riskTolerance: z.coerce.number().min(0).max(100).default(50),
  options: z.array(z.object({ id: z.string().min(1), name: z.string().trim().min(1).max(200) })).min(2).max(10),
  criteria: z
    .array(z.object({ id: z.string().min(1), name: z.string().trim().min(1).max(200), weight: z.coerce.number().min(0).max(100) }))
    .min(1)
    .max(12),
});

export async function POST(request: NextRequest) {
  try {
    const { data: { user } } = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const input = body.safeParse(await request.json().catch(() => null));
    if (!input.success) {
      return NextResponse.json(
        { error: "Need a problem statement, 2 to 10 options and 1 to 12 weighted criteria" },
        { status: 400 }
      );
    }
    const { problemStatement, domain, riskTolerance, options, criteria } = input.data;

    const aiResult = await scoreOptions(
      problemStatement,
      domain,
      options,
      criteria
    );

    const optionScores = computeWeightedScores(
      aiResult.optionScores,
      criteria
    );
    const ranking = buildRanking(optionScores);
    // Risk compares the winner with the runner-up, so read them from the ranking,
    // not from the order the options were entered in.
    const top = ranking[0];
    const second = ranking[1];
    const variance =
      optionScores.length > 0
        ? optionScores.reduce((acc, o) => acc + o.weightedTotal ** 2, 0) / optionScores.length -
          (optionScores.reduce((s, o) => s + o.weightedTotal, 0) / optionScores.length) ** 2
        : 0;
    const riskLevel = classifyRisk(
      riskTolerance,
      variance,
      top?.weightedScore ?? 0,
      second?.weightedScore ?? 0
    );
    const criteriaCoverage = criteria.length * 15;
    const confidence = computeConfidence(
      optionScores,
      criteriaCoverage,
      aiResult.certainty
    );
    const weightVariance = criteria.reduce(
      (acc, c) => acc + (c.weight - 100 / criteria.length) ** 2,
      0
    );
    const maturityScore = computeMaturityScore(
      criteria.length,
      options.length,
      weightVariance,
      confidence
    );

    const result = {
      optionScores,
      ranking,
      riskLevel,
      confidence,
      reasoningTrace: aiResult.reasoningTrace ?? [],
      criteriaUsed: criteria.map((c) => ({ id: c.id, name: c.name, weight: c.weight })),
      maturityScore,
    };

    return NextResponse.json(result);
  } catch (e) {
    console.error("evaluate error", e);
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Evaluation failed" },
      { status: 500 }
    );
  }
}
