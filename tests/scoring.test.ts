import { describe, expect, it } from "vitest";
import { buildRanking, computeConfidence, computeWeightedScores } from "@/lib/services/scoring";

const criteria = [
  { id: "c1", name: "Cost", weight: 60 },
  { id: "c2", name: "Speed", weight: 40 },
];
const row = (id: string, a: number, b: number) => ({
  optionId: id,
  optionName: id,
  scores: [
    { criterionId: "c1", criterionName: "Cost", score: a },
    { criterionId: "c2", criterionName: "Speed", score: b },
  ],
});

describe("scoring", () => {
  it("weights scores by criterion weight", () => {
    const [o] = computeWeightedScores([row("a", 100, 0)], criteria);
    expect(o.weightedTotal).toBe(60);
  });

  it("ranks by weighted total, not entry order", () => {
    const scored = computeWeightedScores([row("low", 10, 10), row("high", 90, 90)], criteria);
    expect(buildRanking(scored).map((r) => r.optionId)).toEqual(["high", "low"]);
  });

  it("is more confident about a clear winner than a near tie", () => {
    const clear = computeWeightedScores([row("a", 90, 90), row("b", 40, 40)], criteria);
    const close = computeWeightedScores([row("a", 61, 61), row("b", 60, 60)], criteria);
    expect(computeConfidence(clear, 60, 0.7)).toBeGreaterThan(computeConfidence(close, 60, 0.7));
  });

  it("keeps confidence between 0 and 1", () => {
    const scored = computeWeightedScores([row("a", 100, 100), row("b", 0, 0)], criteria);
    const c = computeConfidence(scored, 500, 3);
    expect(c).toBeGreaterThanOrEqual(0);
    expect(c).toBeLessThanOrEqual(1);
  });
});
