/**
 * Client-safe scoring logic for What-if mode.
 * Mirrors lib/services/scoring.ts (pure functions, no server deps).
 */
import type { Criterion } from "@/types";

export interface OptionScoreRow {
  optionId: string;
  optionName: string;
  scores: Array<{ criterionId: string; criterionName: string; score: number }>;
}

export interface OptionScoresWithTotal extends OptionScoreRow {
  weightedTotal: number;
}

export function computeWeightedScoresClient(
  optionScores: OptionScoreRow[],
  criteria: Criterion[]
): OptionScoresWithTotal[] {
  const weightMap = new Map(criteria.map((c) => [c.id, c.weight]));
  const totalWeight = criteria.reduce((s, c) => s + c.weight, 0) || 1;
  const norm = 100 / totalWeight;

  return optionScores.map((opt) => {
    let weightedTotal = 0;
    opt.scores.forEach((s) => {
      const w = ((weightMap.get(s.criterionId) ?? 0) * norm) / 100;
      weightedTotal += (s.score / 100) * w;
    });
    weightedTotal = Math.round(weightedTotal * 10000) / 100;
    return {
      ...opt,
      weightedTotal,
    };
  });
}

export function buildRankingClient(
  optionScores: OptionScoresWithTotal[]
): { optionId: string; optionName: string; rank: number; weightedScore: number }[] {
  const sorted = [...optionScores].sort((a, b) => b.weightedTotal - a.weightedTotal);
  return sorted.map((o, i) => ({
    optionId: o.optionId,
    optionName: o.optionName,
    rank: i + 1,
    weightedScore: o.weightedTotal,
  }));
}
