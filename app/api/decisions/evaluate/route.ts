import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/demo";
import { scoreOptions } from "@/lib/services/ai";
import {
  computeWeightedScores,
  classifyRisk,
  computeConfidence,
  buildRanking,
  computeMaturityScore,
} from "@/lib/services/scoring";
import type { DecisionInput, Criterion } from "@/types";

export async function POST(request: NextRequest) {
  try {
    const { data: { user } } = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = (await request.json()) as DecisionInput;
    const { problemStatement, domain, riskTolerance, options, criteria } = body;
    if (!problemStatement || !options?.length || !criteria?.length) {
      return NextResponse.json(
        { error: "Missing problemStatement, options, or criteria" },
        { status: 400 }
      );
    }

    const aiResult = await scoreOptions(
      problemStatement,
      domain ?? "general",
      options,
      criteria as Criterion[]
    );

    const optionScores = computeWeightedScores(
      aiResult.optionScores,
      criteria as Criterion[]
    );
    const ranking = buildRanking(optionScores);
    const top = optionScores[0];
    const second = optionScores[1];
    const variance =
      optionScores.length > 0
        ? optionScores.reduce((acc, o) => acc + o.weightedTotal ** 2, 0) / optionScores.length -
          (optionScores.reduce((s, o) => s + o.weightedTotal, 0) / optionScores.length) ** 2
        : 0;
    const riskLevel = classifyRisk(
      riskTolerance ?? 50,
      variance,
      top?.weightedTotal ?? 0,
      second?.weightedTotal ?? 0
    );
    const criteriaCoverage = criteria.length * 15;
    const confidence = computeConfidence(
      optionScores,
      criteriaCoverage,
      aiResult.certainty ?? 0.5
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
