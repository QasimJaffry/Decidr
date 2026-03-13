import type { Criterion, DecisionOption } from "@/types";
import type { DecisionDomain } from "@/types";

const CRITERIA_EXTRACT_SYSTEM = `You are a decision analyst. Extract 3-6 evaluation criteria suitable for the given problem and domain. Return only valid JSON.`;

/** Extract full decision structure from a free-form description */
export interface ExtractedDecision {
  problemStatement: string;
  domain: DecisionDomain;
  options: Array<{ name: string; description?: string }>;
  criteria: Array<{ name: string; weight: number }>;
  constraints?: string;
}

const CRITERIA_EXTRACT_SCHEMA = `{
  "criteria": [{"id": "string", "name": "string", "weight": number}],
  "reasoning": "string"
}`;

const SCORE_OPTIONS_SYSTEM = `You are a decision analyst. Score each option (0-100) for each criterion. Be consistent and justify briefly. Return only valid JSON.`;

export interface ExtractedCriteria {
  criteria: Array<{ id: string; name: string; weight: number }>;
  reasoning?: string;
}

export interface OptionScoresRaw {
  optionId: string;
  optionName: string;
  scores: Array<{ criterionId: string; criterionName: string; score: number; reasoning?: string }>;
}

export interface ScoreOptionsOutput {
  optionScores: OptionScoresRaw[];
  certainty: number; // 0-1
  reasoningTrace: string[];
}

export async function extractCriteria(
  problemStatement: string,
  domain: string,
  options: DecisionOption[]
): Promise<ExtractedCriteria> {
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) {
    return {
      criteria: [
        { id: "c1", name: "Feasibility", weight: 34 },
        { id: "c2", name: "Impact", weight: 33 },
        { id: "c3", name: "Cost", weight: 33 },
      ],
      reasoning: "Default criteria (no API key).",
    };
  }

  const model = process.env.OPENROUTER_MODEL ?? "openrouter/auto";
  const prompt = `Problem: ${problemStatement}\nDomain: ${domain}\nOptions: ${options.map((o) => o.name).join(", ")}\n\nReturn JSON: ${CRITERIA_EXTRACT_SCHEMA}`;
  const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      messages: [
        { role: "system", content: CRITERIA_EXTRACT_SYSTEM },
        { role: "user", content: prompt },
      ],
      response_format: { type: "json_object" },
      temperature: 0.3,
    }),
  });
  if (!res.ok) throw new Error(`OpenAI error: ${res.status}`);
  const data = (await res.json()) as { choices: Array<{ message: { content: string } }> };
  const raw = data.choices[0]?.message?.content ?? "{}";
  const parsed = JSON.parse(raw) as ExtractedCriteria;
  if (!parsed.criteria?.length) {
    parsed.criteria = [
      { id: "c1", name: "Feasibility", weight: 34 },
      { id: "c2", name: "Impact", weight: 33 },
      { id: "c3", name: "Cost", weight: 33 },
    ];
  }
  const total = parsed.criteria.reduce((s, c) => s + c.weight, 0) || 1;
  parsed.criteria = parsed.criteria.map((c) => ({
    ...c,
    weight: Math.round((c.weight / total) * 100),
  }));
  return parsed;
}

const EXTRACT_DECISION_SYSTEM = `You are a decision analyst. From a user's free-form description of a decision they need to make, extract:
1. problemStatement: a clear one-line problem (e.g. "Choose a database for analytics")
2. domain: one of "engineering", "startup", "hiring", "general"
3. options: 2-6 options they're considering (each with name, optional description)
4. criteria: 3-6 evaluation criteria with weights that sum to 100 (e.g. Cost 35%, Performance 40%)
5. constraints: any mentioned (budget, timeline, etc.) or null
Return only valid JSON.`;

export async function extractDecisionFromDescription(
  description: string
): Promise<ExtractedDecision> {
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) {
    return {
      problemStatement: "Untitled decision",
      domain: "general",
      options: [{ name: "Option A" }, { name: "Option B" }],
      criteria: [
        { name: "Feasibility", weight: 34 },
        { name: "Impact", weight: 33 },
        { name: "Cost", weight: 33 },
      ],
    };
  }

  const model = process.env.OPENROUTER_MODEL ?? "openrouter/auto";
  const schema = `{
  "problemStatement": "string",
  "domain": "engineering" | "startup" | "hiring" | "general",
  "options": [{"name": "string", "description": "string?"}],
  "criteria": [{"name": "string", "weight": number}],
  "constraints": "string or null"
}`;

  const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      messages: [
        { role: "system", content: EXTRACT_DECISION_SYSTEM },
        { role: "user", content: `User description:\n\n${description}\n\nReturn JSON:\n${schema}` },
      ],
      response_format: { type: "json_object" },
      temperature: 0.3,
    }),
  });
  if (!res.ok) throw new Error(`OpenAI error: ${res.status}`);
  const data = (await res.json()) as { choices: Array<{ message: { content: string } }> };
  const raw = data.choices[0]?.message?.content ?? "{}";
  const parsed = JSON.parse(raw) as ExtractedDecision;
  if (!parsed.options?.length) parsed.options = [{ name: "Option A" }, { name: "Option B" }];
  if (!parsed.criteria?.length) {
    parsed.criteria = [
      { name: "Feasibility", weight: 34 },
      { name: "Impact", weight: 33 },
      { name: "Cost", weight: 33 },
    ];
  }
  const total = parsed.criteria.reduce((s, c) => s + c.weight, 0) || 1;
  parsed.criteria = parsed.criteria.map((c) => ({
    ...c,
    weight: Math.round((c.weight / total) * 100),
  }));
  return parsed;
}

export async function scoreOptions(
  problemStatement: string,
  domain: string,
  options: DecisionOption[],
  criteria: Criterion[]
): Promise<ScoreOptionsOutput> {
  const apiKey = process.env.OPENROUTER_API_KEY;
  const criteriaList = criteria.map((c) => `${c.name} (id: ${c.id}, weight: ${c.weight})`).join("\n");
  const optionsList = options.map((o) => `${o.name} (id: ${o.id})`).join("\n");

  const model = process.env.OPENROUTER_MODEL ?? "openrouter/auto";
  const schema = `{
  "optionScores": [
    {
      "optionId": "string",
      "optionName": "string",
      "scores": [{"criterionId": "string", "criterionName": "string", "score": number, "reasoning": "string"}]
    }
  ],
  "certainty": number,
  "reasoningTrace": ["string"]
}`;

  const prompt = `Problem: ${problemStatement}\nDomain: ${domain}\n\nCriteria:\n${criteriaList}\n\nOptions:\n${optionsList}\n\nScore each option 0-100 per criterion. Return only this JSON:\n${schema}`;

  if (!apiKey) {
    const defaultScores: OptionScoresRaw[] = options.map((o, i) => ({
      optionId: o.id,
      optionName: o.name,
      scores: criteria.map((c) => ({
        criterionId: c.id,
        criterionName: c.name,
        score: 50 + (i * 10) % 40,
        reasoning: "Default (no API).",
      })),
    }));
    return {
      optionScores: defaultScores,
      certainty: 0.5,
      reasoningTrace: ["No API key; default scores applied."],
    };
  }

  const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      messages: [
        { role: "system", content: SCORE_OPTIONS_SYSTEM },
        { role: "user", content: prompt },
      ],
      response_format: { type: "json_object" },
      temperature: 0.2,
    }),
  });
  if (!res.ok) throw new Error(`OpenAI error: ${res.status}`);
  const data = (await res.json()) as { choices: Array<{ message: { content: string } }> };
  const raw = data.choices[0]?.message?.content ?? "{}";
  const parsed = JSON.parse(raw) as ScoreOptionsOutput;
  if (!parsed.optionScores?.length) throw new Error("Invalid AI response: missing optionScores");
  return parsed;
}
