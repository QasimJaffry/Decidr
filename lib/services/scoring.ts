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

export function computeConfidence(
  optionScores: OptionScores[],
  criteriaCoverage: number,
  aiCertainty: number
): number {
  if (optionScores.length === 0) return 0;
  const scores = optionScores.map((o) => o.weightedTotal);
  const mean = scores.reduce((a, b) => a + b, 0) / scores.length;
  const variance = scores.reduce((a, b) => a + (b - mean) ** 2, 0) / scores.length;
  const spread = Math.sqrt(variance);
  const spreadFactor = Math.max(0, 1 - spread / 50);
  const coverage = Math.min(1, criteriaCoverage / 100);
  return (spreadFactor * 0.4 + coverage * 0.3 + Math.min(1, aiCertainty) * 0.3);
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
