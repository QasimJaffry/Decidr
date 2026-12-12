import { describe, expect, it } from "vitest";
import {
  alignScores,
  criteriaReply,
  decisionReply,
  normalizeWeights,
  parseModelJson,
  scoresReply,
} from "@/lib/services/ai-parse";

describe("parseModelJson", () => {
  it("reads plain JSON", () => {
    expect(parseModelJson('{"a":1}')).toEqual({ a: 1 });
  });
  it("reads JSON inside code fences with chatter around it", () => {
    expect(parseModelJson('Sure! Here it is:\n```json\n{"a": 2}\n```\nLet me know.')).toEqual({ a: 2 });
  });
  it("throws a readable error on a reply with no object", () => {
    expect(() => parseModelJson("I can't help with that")).toThrow("no JSON object");
  });
  it("throws a readable error on broken JSON", () => {
    expect(() => parseModelJson('{"a": 1,}')).toThrow("not valid JSON");
  });
});

describe("normalizeWeights", () => {
  const sum = (xs: { weight: number }[]) => xs.reduce((s, x) => s + x.weight, 0);
  it("sums to exactly 100 where plain rounding gives 99", () => {
    const out = normalizeWeights([{ weight: 1 }, { weight: 1 }, { weight: 1 }]);
    expect(sum(out)).toBe(100);
    expect(out.map((x) => x.weight).sort()).toEqual([33, 33, 34]);
  });
  it("scales weights that don't add to 100", () => {
    expect(normalizeWeights([{ weight: 3 }, { weight: 1 }]).map((x) => x.weight)).toEqual([75, 25]);
  });
  it("turns all-zero weights into equal weights", () => {
    expect(sum(normalizeWeights([{ weight: 0 }, { weight: 0 }, { weight: 0 }, { weight: 0 }]))).toBe(100);
  });
});

describe("reply schemas", () => {
  it("coerces string numbers and clamps scores to 0-100", () => {
    const r = scoresReply.parse({
      optionScores: [{ optionId: "a", scores: [{ criterionId: "c1", score: "140" }, { criterionId: "c2", score: -5 }] }],
      certainty: "0.8",
      reasoningTrace: [],
    });
    expect(r.optionScores[0].scores.map((s) => s.score)).toEqual([100, 0]);
    expect(r.certainty).toBe(0.8);
  });
  it("reads a certainty given as a percentage", () => {
    expect(scoresReply.parse({ optionScores: [{ scores: [] }], certainty: 72 }).certainty).toBe(0.72);
  });
  it("rejects a reply with no option scores", () => {
    expect(() => scoresReply.parse({ optionScores: [], certainty: 1 })).toThrow();
  });
  it("falls back on an unknown domain instead of failing the whole extract", () => {
    const r = decisionReply.parse({ problemStatement: "Pick a DB", domain: "databases", options: [], criteria: [] });
    expect(r.domain).toBe("general");
  });
  it("drops negative weights to 0", () => {
    expect(criteriaReply.parse({ criteria: [{ name: "Cost", weight: -10 }] }).criteria[0].weight).toBe(0);
  });
});

describe("alignScores", () => {
  const options = [
    { id: "o1", name: "Postgres" },
    { id: "o2", name: "ClickHouse" },
  ];
  const criteria = [
    { id: "c1", name: "Cost" },
    { id: "c2", name: "Speed" },
  ];

  it("matches by name when the model invents ids, and keeps the caller's order", () => {
    const reply = scoresReply.parse({
      optionScores: [
        { optionId: "x", optionName: "clickhouse", scores: [{ criterionName: "speed", score: 90 }, { criterionName: "Cost", score: 60 }] },
        { optionId: "o1", scores: [{ criterionId: "c2", score: 50 }, { criterionId: "c1", score: 80 }] },
      ],
      certainty: 0.7,
    });
    const out = alignScores(reply, options, criteria);
    expect(out.map((o) => o.optionId)).toEqual(["o1", "o2"]);
    expect(out[1].scores).toEqual([
      { criterionId: "c1", criterionName: "Cost", score: 60, reasoning: undefined },
      { criterionId: "c2", criterionName: "Speed", score: 90, reasoning: undefined },
    ]);
  });

  it("throws when an option is missing instead of scoring it 0", () => {
    const reply = scoresReply.parse({
      optionScores: [{ optionId: "o1", scores: [{ criterionId: "c1", score: 1 }, { criterionId: "c2", score: 1 }] }],
      certainty: 1,
    });
    expect(() => alignScores(reply, options, criteria)).toThrow('no scores for "ClickHouse"');
  });

  it("throws when a criterion is missing for an option", () => {
    const reply = scoresReply.parse({
      optionScores: [
        { optionId: "o1", scores: [{ criterionId: "c1", score: 1 }] },
        { optionId: "o2", scores: [{ criterionId: "c1", score: 1 }, { criterionId: "c2", score: 1 }] },
      ],
      certainty: 1,
    });
    expect(() => alignScores(reply, options, criteria)).toThrow('no "Speed" score for "Postgres"');
  });
});
