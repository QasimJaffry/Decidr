import type { AIEvaluationResult, Criterion, OptionScores, RiskLevel } from "@/types";

/**
 * Deterministic scoring engine.
 * Weighted score = sum over criteria of (weight/100 * normalized_score/100)
 * Normalized so weights sum to 100.
 */
export function computeWeightedScores(
  optionScores: Array<{ optionId: string; optionName: string; scores: Array<{ criterionId: string; criterionName: string; score: number }> }>,
  criteria: Criterion[]
): OptionScores[] {
  const weightMap = new Map(criteria.map((c) => [c.id, c.weight]));
  const totalWeight = criteria.reduce((s, c) => s + c.weight, 0) || 1;
  const norm = 100 / totalWeight;

  return optionScores.map((opt) => {
    let weightedTotal = 0;
    const scores = opt.scores.map((s) => {
      const w = (weightMap.get(s.criterionId) ?? 0) * norm / 100;
      const contrib = (s.score / 100) * w;
      weightedTotal += contrib;
      return { ...s, reasoning: (s as { reasoning?: string }).reasoning };
    });
    weightedTotal = Math.round(weightedTotal * 10000) / 100;
    return {
      optionId: opt.optionId,
      optionName: opt.optionName,
      scores,
      weightedTotal,
    };
  });
}

export function classifyRisk(
  riskTolerance: number,
  scoreVariance: number,
  topScore: number,
  secondScore: number
): RiskLevel {
  const gap = topScore - secondScore;
  if (scoreVariance > 400 && gap < 5) return "high"; // tight cluster
  if (riskTolerance >= 70 && gap > 15) return "low";
  if (riskTolerance <= 30 || gap < 3) return "high";
  return "medium";
}

/**
 * How sure the engine is about its top pick, 0 to 1.
 * The main signal is the lead the winner has over the runner-up: a 20-point lead counts as
 * fully clear, a tie as not clear at all. Criteria coverage and the model's own certainty
 * make up the rest. (An earlier version used the spread of all totals and read a wide spread
 * as less confident, which is backwards: a clear winner widens the spread.)
 */
export function computeConfidence(
  optionScores: OptionScores[],
  criteriaCoverage: number,
  aiCertainty: number
): number {
  if (optionScores.length === 0) return 0;
  const totals = optionScores.map((o) => o.weightedTotal).sort((a, b) => b - a);
  const lead = totals.length > 1 ? totals[0] - totals[1] : 20;
  const margin = Math.min(1, Math.max(0, lead / 20));
  const coverage = Math.min(1, criteriaCoverage / 100);
  const certainty = Math.min(1, Math.max(0, aiCertainty));
  return margin * 0.4 + coverage * 0.3 + certainty * 0.3;
}

export function buildRanking(optionScores: OptionScores[]): AIEvaluationResult["ranking"] {
  const sorted = [...optionScores].sort((a, b) => b.weightedTotal - a.weightedTotal);
  return sorted.map((o, i) => ({
    optionId: o.optionId,
    optionName: o.optionName,
    rank: i + 1,
    weightedScore: o.weightedTotal,
  }));
}

/**
 * Decision maturity: 0-100 score based on criteria count, option count,
 * weight distribution, and confidence.
 */
export function computeMaturityScore(
  criteriaCount: number,
  optionsCount: number,
  weightVariance: number,
  confidence: number
): number {
  const criteriaScore = Math.min(100, criteriaCount * 18);
  const optionsScore = Math.min(100, optionsCount * 25);
  const balanceScore = weightVariance < 200 ? 100 : Math.max(0, 100 - weightVariance / 10);
  const confScore = confidence * 100;
  return Math.round(
    criteriaScore * 0.25 + optionsScore * 0.2 + balanceScore * 0.25 + confScore * 0.3
  );
}
