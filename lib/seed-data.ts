import type { AIEvaluationResult, DecisionDomain } from "@/types";

type SeedDecisionPayload = {
  problem_statement: string;
  domain: DecisionDomain;
  constraints: string | null;
  risk_tolerance: number;
  options: { id: string; name: string; description?: string }[];
  criteria: { id: string; name: string; weight: number }[];
  result: AIEvaluationResult;
};

/**
 * Demo data for screenshots and onboarding.
 * Order: first items (CRM, Offsite) are inserted last so they appear first on dashboard (most recent).
 * Keep 1–2 with short, readable titles for portfolio screenshots (e.g. CRM, hiring, offsite).
 */
export const SEED_DECISIONS: SeedDecisionPayload[] = [
  {
    problem_statement: "Which CRM for the sales team?",
    domain: "startup",
    constraints: "Must integrate with Slack and our existing billing stack. Budget under $200/seat/month.",
    risk_tolerance: 40,
    options: [
      { id: "opt-1", name: "HubSpot", description: "All-in-one marketing and sales" },
      { id: "opt-2", name: "Salesforce", description: "Enterprise standard" },
      { id: "opt-3", name: "Pipedrive", description: "Pipeline-focused, simple" },
      { id: "opt-4", name: "Close", description: "Built for inside sales" },
    ],
    criteria: [
      { id: "c1", name: "Ease of setup", weight: 25 },
      { id: "c2", name: "Integrations", weight: 25 },
      { id: "c3", name: "Cost", weight: 25 },
      { id: "c4", name: "Team adoption", weight: 25 },
    ],
    result: {
      optionScores: [
        {
          optionId: "opt-1",
          optionName: "HubSpot",
          weightedTotal: 78.5,
          scores: [
            { criterionId: "c1", criterionName: "Ease of setup", score: 82 },
            { criterionId: "c2", criterionName: "Integrations", score: 88 },
            { criterionId: "c3", criterionName: "Cost", score: 65 },
            { criterionId: "c4", criterionName: "Team adoption", score: 79 },
          ],
        },
        {
          optionId: "opt-2",
          optionName: "Salesforce",
          weightedTotal: 71.2,
          scores: [
            { criterionId: "c1", criterionName: "Ease of setup", score: 55 },
            { criterionId: "c2", criterionName: "Integrations", score: 95 },
            { criterionId: "c3", criterionName: "Cost", score: 48 },
            { criterionId: "c4", criterionName: "Team adoption", score: 87 },
          ],
        },
        {
          optionId: "opt-3",
          optionName: "Pipedrive",
          weightedTotal: 74.8,
          scores: [
            { criterionId: "c1", criterionName: "Ease of setup", score: 90 },
            { criterionId: "c2", criterionName: "Integrations", score: 72 },
            { criterionId: "c3", criterionName: "Cost", score: 85 },
            { criterionId: "c4", criterionName: "Team adoption", score: 52 },
          ],
        },
        {
          optionId: "opt-4",
          optionName: "Close",
          weightedTotal: 69.0,
          scores: [
            { criterionId: "c1", criterionName: "Ease of setup", score: 75 },
            { criterionId: "c2", criterionName: "Integrations", score: 68 },
            { criterionId: "c3", criterionName: "Cost", score: 80 },
            { criterionId: "c4", criterionName: "Team adoption", score: 53 },
          ],
        },
      ],
      ranking: [
        { optionId: "opt-1", optionName: "HubSpot", rank: 1, weightedScore: 78.5 },
        { optionId: "opt-3", optionName: "Pipedrive", rank: 2, weightedScore: 74.8 },
        { optionId: "opt-2", optionName: "Salesforce", rank: 3, weightedScore: 71.2 },
        { optionId: "opt-4", optionName: "Close", rank: 4, weightedScore: 69.0 },
      ],
      riskLevel: "low",
      confidence: 0.82,
      reasoningTrace: [
        "Evaluated each option against the four criteria with equal weight.",
        "HubSpot leads on integrations and ease of setup; cost is the main trade-off.",
        "Pipedrive is strong on cost and setup but weaker on integrations.",
        "Clear top choice with moderate spread between options.",
      ],
      criteriaUsed: [
        { id: "c1", name: "Ease of setup", weight: 25 },
        { id: "c2", name: "Integrations", weight: 25 },
        { id: "c3", name: "Cost", weight: 25 },
        { id: "c4", name: "Team adoption", weight: 25 },
      ],
      maturityScore: 88,
    },
  },
  {
    problem_statement: "Build vs buy for our analytics pipeline",
    domain: "engineering",
    constraints: "Needs to handle 10M events/day. Team of 3 engineers.",
    risk_tolerance: 55,
    options: [
      { id: "opt-1", name: "Build in-house (ClickHouse + Kafka)" },
      { id: "opt-2", name: "Segment + Warehouse" },
      { id: "opt-3", name: "Mixpanel + BigQuery" },
      { id: "opt-4", name: "PostHog self-hosted" },
    ],
    criteria: [
      { id: "c1", name: "Time to ship", weight: 30 },
      { id: "c2", name: "Total cost (1 yr)", weight: 25 },
      { id: "c3", name: "Flexibility", weight: 25 },
      { id: "c4", name: "Maintenance burden", weight: 20 },
    ],
    result: {
      optionScores: [
        {
          optionId: "opt-1",
          optionName: "Build in-house (ClickHouse + Kafka)",
          weightedTotal: 72.0,
          scores: [
            { criterionId: "c1", criterionName: "Time to ship", score: 45 },
            { criterionId: "c2", criterionName: "Total cost (1 yr)", score: 85 },
            { criterionId: "c3", criterionName: "Flexibility", score: 95 },
            { criterionId: "c4", criterionName: "Maintenance burden", score: 55 },
          ],
        },
        {
          optionId: "opt-2",
          optionName: "Segment + Warehouse",
          weightedTotal: 80.5,
          scores: [
            { criterionId: "c1", criterionName: "Time to ship", score: 88 },
            { criterionId: "c2", criterionName: "Total cost (1 yr)", score: 62 },
            { criterionId: "c3", criterionName: "Flexibility", score: 78 },
            { criterionId: "c4", criterionName: "Maintenance burden", score: 94 },
          ],
        },
        {
          optionId: "opt-3",
          optionName: "Mixpanel + BigQuery",
          weightedTotal: 76.2,
          scores: [
            { criterionId: "c1", criterionName: "Time to ship", score: 82 },
            { criterionId: "c2", criterionName: "Total cost (1 yr)", score: 70 },
            { criterionId: "c3", criterionName: "Flexibility", score: 72 },
            { criterionId: "c4", criterionName: "Maintenance burden", score: 81 },
          ],
        },
        {
          optionId: "opt-4",
          optionName: "PostHog self-hosted",
          weightedTotal: 74.0,
          scores: [
            { criterionId: "c1", criterionName: "Time to ship", score: 75 },
            { criterionId: "c2", criterionName: "Total cost (1 yr)", score: 88 },
            { criterionId: "c3", criterionName: "Flexibility", score: 80 },
            { criterionId: "c4", criterionName: "Maintenance burden", score: 53 },
          ],
        },
      ],
      ranking: [
        { optionId: "opt-2", optionName: "Segment + Warehouse", rank: 1, weightedScore: 80.5 },
        { optionId: "opt-3", optionName: "Mixpanel + BigQuery", rank: 2, weightedScore: 76.2 },
        { optionId: "opt-4", optionName: "PostHog self-hosted", rank: 3, weightedScore: 74.0 },
        { optionId: "opt-1", optionName: "Build in-house (ClickHouse + Kafka)", rank: 4, weightedScore: 72.0 },
      ],
      riskLevel: "medium",
      confidence: 0.71,
      reasoningTrace: [
        "Weighted time-to-ship and maintenance heavily given team size.",
        "Segment + Warehouse offers fastest path and low ops burden.",
        "Build-in-house scores high on cost and flexibility but high maintenance risk.",
      ],
      criteriaUsed: [
        { id: "c1", name: "Time to ship", weight: 30 },
        { id: "c2", name: "Total cost (1 yr)", weight: 25 },
        { id: "c3", name: "Flexibility", weight: 25 },
        { id: "c4", name: "Maintenance burden", weight: 20 },
      ],
      maturityScore: 85,
    },
  },
  {
    problem_statement: "Senior backend engineer: who do we hire?",
    domain: "hiring",
    constraints: "Must be able to start within 6 weeks. Remote OK.",
    risk_tolerance: 35,
    options: [
      { id: "opt-1", name: "Candidate A — ex-FAANG, 8 yrs" },
      { id: "opt-2", name: "Candidate B — startup background, 5 yrs" },
      { id: "opt-3", name: "Candidate C — open-source lead, 6 yrs" },
    ],
    criteria: [
      { id: "c1", name: "System design", weight: 30 },
      { id: "c2", name: "Culture fit", weight: 25 },
      { id: "c3", name: "Start date", weight: 20 },
      { id: "c4", name: "Growth potential", weight: 25 },
    ],
    result: {
      optionScores: [
        {
          optionId: "opt-1",
          optionName: "Candidate A — ex-FAANG, 8 yrs",
          weightedTotal: 81.0,
          scores: [
            { criterionId: "c1", criterionName: "System design", score: 92 },
            { criterionId: "c2", criterionName: "Culture fit", score: 68 },
            { criterionId: "c3", criterionName: "Start date", score: 85 },
            { criterionId: "c4", criterionName: "Growth potential", score: 79 },
          ],
        },
        {
          optionId: "opt-2",
          optionName: "Candidate B — startup background, 5 yrs",
          weightedTotal: 84.8,
          scores: [
            { criterionId: "c1", criterionName: "System design", score: 78 },
            { criterionId: "c2", criterionName: "Culture fit", score: 95 },
            { criterionId: "c3", criterionName: "Start date", score: 90 },
            { criterionId: "c4", criterionName: "Growth potential", score: 86 },
          ],
        },
        {
          optionId: "opt-3",
          optionName: "Candidate C — open-source lead, 6 yrs",
          weightedTotal: 79.2,
          scores: [
            { criterionId: "c1", criterionName: "System design", score: 88 },
            { criterionId: "c2", criterionName: "Culture fit", score: 82 },
            { criterionId: "c3", criterionName: "Start date", score: 55 },
            { criterionId: "c4", criterionName: "Growth potential", score: 92 },
          ],
        },
      ],
      ranking: [
        { optionId: "opt-2", optionName: "Candidate B — startup background, 5 yrs", rank: 1, weightedScore: 84.8 },
        { optionId: "opt-1", optionName: "Candidate A — ex-FAANG, 8 yrs", rank: 2, weightedScore: 81.0 },
        { optionId: "opt-3", optionName: "Candidate C — open-source lead, 6 yrs", rank: 3, weightedScore: 79.2 },
      ],
      riskLevel: "low",
      confidence: 0.89,
      reasoningTrace: [
        "Candidate B leads on culture fit and start date with strong system design.",
        "Candidate A is strongest on system design but lower culture fit.",
        "Candidate C has later start date; otherwise strong profile.",
      ],
      criteriaUsed: [
        { id: "c1", name: "System design", weight: 30 },
        { id: "c2", name: "Culture fit", weight: 25 },
        { id: "c3", name: "Start date", weight: 20 },
        { id: "c4", name: "Growth potential", weight: 25 },
      ],
      maturityScore: 92,
    },
  },
  {
    problem_statement: "Where should we run our next team offsite?",
    domain: "general",
    constraints: "20 people, 2 nights. Prefer driveable from SF.",
    risk_tolerance: 50,
    options: [
      { id: "opt-1", name: "Lake Tahoe" },
      { id: "opt-2", name: "Napa Valley" },
      { id: "opt-3", name: "Monterey / Carmel" },
      { id: "opt-4", name: "Half Moon Bay" },
    ],
    criteria: [
      { id: "c1", name: "Venue quality", weight: 30 },
      { id: "c2", name: "Budget", weight: 25 },
      { id: "c3", name: "Activities", weight: 25 },
      { id: "c4", name: "Accessibility", weight: 20 },
    ],
    result: {
      optionScores: [
        {
          optionId: "opt-1",
          optionName: "Lake Tahoe",
          weightedTotal: 82.5,
          scores: [
            { criterionId: "c1", criterionName: "Venue quality", score: 90 },
            { criterionId: "c2", criterionName: "Budget", score: 72 },
            { criterionId: "c3", criterionName: "Activities", score: 95 },
            { criterionId: "c4", criterionName: "Accessibility", score: 73 },
          ],
        },
        {
          optionId: "opt-2",
          optionName: "Napa Valley",
          weightedTotal: 78.0,
          scores: [
            { criterionId: "c1", criterionName: "Venue quality", score: 92 },
            { criterionId: "c2", criterionName: "Budget", score: 58 },
            { criterionId: "c3", criterionName: "Activities", score: 75 },
            { criterionId: "c4", criterionName: "Accessibility", score: 87 },
          ],
        },
        {
          optionId: "opt-3",
          optionName: "Monterey / Carmel",
          weightedTotal: 76.2,
          scores: [
            { criterionId: "c1", criterionName: "Venue quality", score: 85 },
            { criterionId: "c2", criterionName: "Budget", score: 70 },
            { criterionId: "c3", criterionName: "Activities", score: 72 },
            { criterionId: "c4", criterionName: "Accessibility", score: 78 },
          ],
        },
        {
          optionId: "opt-4",
          optionName: "Half Moon Bay",
          weightedTotal: 71.8,
          scores: [
            { criterionId: "c1", criterionName: "Venue quality", score: 78 },
            { criterionId: "c2", criterionName: "Budget", score: 82 },
            { criterionId: "c3", criterionName: "Activities", score: 55 },
            { criterionId: "c4", criterionName: "Accessibility", score: 92 },
          ],
        },
      ],
      ranking: [
        { optionId: "opt-1", optionName: "Lake Tahoe", rank: 1, weightedScore: 82.5 },
        { optionId: "opt-2", optionName: "Napa Valley", rank: 2, weightedScore: 78.0 },
        { optionId: "opt-3", optionName: "Monterey / Carmel", rank: 3, weightedScore: 76.2 },
        { optionId: "opt-4", optionName: "Half Moon Bay", rank: 4, weightedScore: 71.8 },
      ],
      riskLevel: "low",
      confidence: 0.78,
      reasoningTrace: [
        "Lake Tahoe leads on activities and venue; budget is the main constraint.",
        "Napa scores high on venue and accessibility but higher cost.",
        "Half Moon Bay is most accessible and budget-friendly; fewer activities.",
      ],
      criteriaUsed: [
        { id: "c1", name: "Venue quality", weight: 30 },
        { id: "c2", name: "Budget", weight: 25 },
        { id: "c3", name: "Activities", weight: 25 },
        { id: "c4", name: "Accessibility", weight: 20 },
      ],
      maturityScore: 80,
    },
  },
  {
    problem_statement: "Monorepo vs multi-repo for our frontend apps",
    domain: "engineering",
    constraints: "We have 4 apps and a shared design system. CI already on GitHub Actions.",
    risk_tolerance: 45,
    options: [
      { id: "opt-1", name: "Turborepo monorepo" },
      { id: "opt-2", name: "Nx monorepo" },
      { id: "opt-3", name: "Keep separate repos + npm packages" },
    ],
    criteria: [
      { id: "c1", name: "DX / refactor speed", weight: 35 },
      { id: "c2", name: "CI complexity", weight: 25 },
      { id: "c3", name: "Onboarding", weight: 20 },
      { id: "c4", name: "Tooling maturity", weight: 20 },
    ],
    result: {
      optionScores: [
        {
          optionId: "opt-1",
          optionName: "Turborepo monorepo",
          weightedTotal: 83.5,
          scores: [
            { criterionId: "c1", criterionName: "DX / refactor speed", score: 92 },
            { criterionId: "c2", criterionName: "CI complexity", score: 78 },
            { criterionId: "c3", criterionName: "Onboarding", score: 82 },
            { criterionId: "c4", criterionName: "Tooling maturity", score: 82 },
          ],
        },
        {
          optionId: "opt-2",
          optionName: "Nx monorepo",
          weightedTotal: 79.0,
          scores: [
            { criterionId: "c1", criterionName: "DX / refactor speed", score: 88 },
            { criterionId: "c2", criterionName: "CI complexity", score: 72 },
            { criterionId: "c3", criterionName: "Onboarding", score: 68 },
            { criterionId: "c4", criterionName: "Tooling maturity", score: 88 },
          ],
        },
        {
          optionId: "opt-3",
          optionName: "Keep separate repos + npm packages",
          weightedTotal: 62.3,
          scores: [
            { criterionId: "c1", criterionName: "DX / refactor speed", score: 55 },
            { criterionId: "c2", criterionName: "CI complexity", score: 65 },
            { criterionId: "c3", criterionName: "Onboarding", score: 72 },
            { criterionId: "c4", criterionName: "Tooling maturity", score: 58 },
          ],
        },
      ],
      ranking: [
        { optionId: "opt-1", optionName: "Turborepo monorepo", rank: 1, weightedScore: 83.5 },
        { optionId: "opt-2", optionName: "Nx monorepo", rank: 2, weightedScore: 79.0 },
        { optionId: "opt-3", optionName: "Keep separate repos + npm packages", rank: 3, weightedScore: 62.3 },
      ],
      riskLevel: "low",
      confidence: 0.91,
      reasoningTrace: [
        "Turborepo aligns best with existing GitHub Actions and team size.",
        "Nx offers more features but steeper learning curve.",
        "Staying multi-repo increases refactor friction and version drift.",
      ],
      criteriaUsed: [
        { id: "c1", name: "DX / refactor speed", weight: 35 },
        { id: "c2", name: "CI complexity", weight: 25 },
        { id: "c3", name: "Onboarding", weight: 20 },
        { id: "c4", name: "Tooling maturity", weight: 20 },
      ],
      maturityScore: 90,
    },
  },
  {
    problem_statement: "Pricing model for our new B2B product",
    domain: "startup",
    constraints: "Must support both SMB and mid-market. Annual contracts preferred.",
    risk_tolerance: 60,
    options: [
      { id: "opt-1", name: "Per-seat monthly" },
      { id: "opt-2", name: "Usage-based (events)" },
      { id: "opt-3", name: "Tiered flat (Starter / Pro / Enterprise)" },
      { id: "opt-4", name: "Hybrid: base + usage" },
    ],
    criteria: [
      { id: "c1", name: "Revenue predictability", weight: 25 },
      { id: "c2", name: "Sales cycle fit", weight: 25 },
      { id: "c3", name: "Upsell path", weight: 25 },
      { id: "c4", name: "Simplicity", weight: 25 },
    ],
    result: {
      optionScores: [
        {
          optionId: "opt-1",
          optionName: "Per-seat monthly",
          weightedTotal: 75.0,
          scores: [
            { criterionId: "c1", criterionName: "Revenue predictability", score: 88 },
            { criterionId: "c2", criterionName: "Sales cycle fit", score: 72 },
            { criterionId: "c3", criterionName: "Upsell path", score: 85 },
            { criterionId: "c4", criterionName: "Simplicity", score: 55 },
          ],
        },
        {
          optionId: "opt-2",
          optionName: "Usage-based (events)",
          weightedTotal: 68.8,
          scores: [
            { criterionId: "c1", criterionName: "Revenue predictability", score: 45 },
            { criterionId: "c2", criterionName: "Sales cycle fit", score: 78 },
            { criterionId: "c3", criterionName: "Upsell path", score: 82 },
            { criterionId: "c4", criterionName: "Simplicity", score: 70 },
          ],
        },
        {
          optionId: "opt-3",
          optionName: "Tiered flat (Starter / Pro / Enterprise)",
          weightedTotal: 80.2,
          scores: [
            { criterionId: "c1", criterionName: "Revenue predictability", score: 92 },
            { criterionId: "c2", criterionName: "Sales cycle fit", score: 85 },
            { criterionId: "c3", criterionName: "Upsell path", score: 88 },
            { criterionId: "c4", criterionName: "Simplicity", score: 56 },
          ],
        },
        {
          optionId: "opt-4",
          optionName: "Hybrid: base + usage",
          weightedTotal: 77.5,
          scores: [
            { criterionId: "c1", criterionName: "Revenue predictability", score: 72 },
            { criterionId: "c2", criterionName: "Sales cycle fit", score: 80 },
            { criterionId: "c3", criterionName: "Upsell path", score: 90 },
            { criterionId: "c4", criterionName: "Simplicity", score: 68 },
          ],
        },
      ],
      ranking: [
        { optionId: "opt-3", optionName: "Tiered flat (Starter / Pro / Enterprise)", rank: 1, weightedScore: 80.2 },
        { optionId: "opt-4", optionName: "Hybrid: base + usage", rank: 2, weightedScore: 77.5 },
        { optionId: "opt-1", optionName: "Per-seat monthly", rank: 3, weightedScore: 75.0 },
        { optionId: "opt-2", optionName: "Usage-based (events)", rank: 4, weightedScore: 68.8 },
      ],
      riskLevel: "medium",
      confidence: 0.69,
      reasoningTrace: [
        "Tiered flat supports predictable revenue and clear upsell; simplicity is the trade-off.",
        "Hybrid balances predictability with growth; more complex to explain.",
        "Usage-based is weakest on predictability for finance and planning.",
      ],
      criteriaUsed: [
        { id: "c1", name: "Revenue predictability", weight: 25 },
        { id: "c2", name: "Sales cycle fit", weight: 25 },
        { id: "c3", name: "Upsell path", weight: 25 },
        { id: "c4", name: "Simplicity", weight: 25 },
      ],
      maturityScore: 82,
    },
  },
  {
    problem_statement: "Which design tool should design use for our design system?",
    domain: "general",
    constraints: "Must support components, variants, and dev handoff. 5 designers.",
    risk_tolerance: 40,
    options: [
      { id: "opt-1", name: "Figma" },
      { id: "opt-2", name: "Penpot" },
      { id: "opt-3", name: "Figma + Figma Dev Mode" },
    ],
    criteria: [
      { id: "c1", name: "Collaboration", weight: 30 },
      { id: "c2", name: "Dev handoff", weight: 30 },
      { id: "c3", name: "Cost", weight: 20 },
      { id: "c4", name: "Learning curve", weight: 20 },
    ],
    result: {
      optionScores: [
        {
          optionId: "opt-1",
          optionName: "Figma",
          weightedTotal: 82.0,
          scores: [
            { criterionId: "c1", criterionName: "Collaboration", score: 92 },
            { criterionId: "c2", criterionName: "Dev handoff", score: 85 },
            { criterionId: "c3", criterionName: "Cost", score: 65 },
            { criterionId: "c4", criterionName: "Learning curve", score: 84 },
          ],
        },
        {
          optionId: "opt-2",
          optionName: "Penpot",
          weightedTotal: 64.5,
          scores: [
            { criterionId: "c1", criterionName: "Collaboration", score: 72 },
            { criterionId: "c2", criterionName: "Dev handoff", score: 58 },
            { criterionId: "c3", criterionName: "Cost", score: 95 },
            { criterionId: "c4", criterionName: "Learning curve", score: 33 },
          ],
        },
        {
          optionId: "opt-3",
          optionName: "Figma + Figma Dev Mode",
          weightedTotal: 86.5,
          scores: [
            { criterionId: "c1", criterionName: "Collaboration", score: 92 },
            { criterionId: "c2", criterionName: "Dev handoff", score: 95 },
            { criterionId: "c3", criterionName: "Cost", score: 55 },
            { criterionId: "c4", criterionName: "Learning curve", score: 90 },
          ],
        },
      ],
      ranking: [
        { optionId: "opt-3", optionName: "Figma + Figma Dev Mode", rank: 1, weightedScore: 86.5 },
        { optionId: "opt-1", optionName: "Figma", rank: 2, weightedScore: 82.0 },
        { optionId: "opt-2", optionName: "Penpot", rank: 3, weightedScore: 64.5 },
      ],
      riskLevel: "low",
      confidence: 0.85,
      reasoningTrace: [
        "Figma + Dev Mode best supports handoff and collaboration; cost is higher.",
        "Figma alone is strong; Dev Mode adds clear value for engineering.",
        "Penpot is cost-effective but weaker on handoff and team familiarity.",
      ],
      criteriaUsed: [
        { id: "c1", name: "Collaboration", weight: 30 },
        { id: "c2", name: "Dev handoff", weight: 30 },
        { id: "c3", name: "Cost", weight: 20 },
        { id: "c4", name: "Learning curve", weight: 20 },
      ],
      maturityScore: 87,
    },
  },
  {
    problem_statement: "Should we hire a dedicated DevOps engineer or use managed services?",
    domain: "hiring",
    constraints: "We have 8 engineers. Current infra: Vercel + Supabase + some AWS.",
    risk_tolerance: 50,
    options: [
      { id: "opt-1", name: "Hire DevOps (1 FTE)" },
      { id: "opt-2", name: "Fully managed (Vercel, Supabase, etc.)" },
      { id: "opt-3", name: "Contract DevOps 2 days/week" },
    ],
    criteria: [
      { id: "c1", name: "Reliability", weight: 30 },
      { id: "c2", name: "Cost (year 1)", weight: 25 },
      { id: "c3", name: "Velocity", weight: 25 },
      { id: "c4", name: "Control / flexibility", weight: 20 },
    ],
    result: {
      optionScores: [
        {
          optionId: "opt-1",
          optionName: "Hire DevOps (1 FTE)",
          weightedTotal: 74.2,
          scores: [
            { criterionId: "c1", criterionName: "Reliability", score: 88 },
            { criterionId: "c2", criterionName: "Cost (year 1)", score: 48 },
            { criterionId: "c3", criterionName: "Velocity", score: 72 },
            { criterionId: "c4", criterionName: "Control / flexibility", score: 95 },
          ],
        },
        {
          optionId: "opt-2",
          optionName: "Fully managed (Vercel, Supabase, etc.)",
          weightedTotal: 80.8,
          scores: [
            { criterionId: "c1", criterionName: "Reliability", score: 90 },
            { criterionId: "c2", criterionName: "Cost (year 1)", score: 85 },
            { criterionId: "c3", criterionName: "Velocity", score: 95 },
            { criterionId: "c4", criterionName: "Control / flexibility", score: 53 },
          ],
        },
        {
          optionId: "opt-3",
          optionName: "Contract DevOps 2 days/week",
          weightedTotal: 72.5,
          scores: [
            { criterionId: "c1", criterionName: "Reliability", score: 75 },
            { criterionId: "c2", criterionName: "Cost (year 1)", score: 78 },
            { criterionId: "c3", criterionName: "Velocity", score: 65 },
            { criterionId: "c4", criterionName: "Control / flexibility", score: 82 },
          ],
        },
      ],
      ranking: [
        { optionId: "opt-2", optionName: "Fully managed (Vercel, Supabase, etc.)", rank: 1, weightedScore: 80.8 },
        { optionId: "opt-1", optionName: "Hire DevOps (1 FTE)", rank: 2, weightedScore: 74.2 },
        { optionId: "opt-3", optionName: "Contract DevOps 2 days/week", rank: 3, weightedScore: 72.5 },
      ],
      riskLevel: "medium",
      confidence: 0.74,
      reasoningTrace: [
        "Fully managed aligns with current stack and team size; best velocity and cost.",
        "Hire gives most control but higher cost and ramp time.",
        "Contract is a middle ground; context switching can slow velocity.",
      ],
      criteriaUsed: [
        { id: "c1", name: "Reliability", weight: 30 },
        { id: "c2", name: "Cost (year 1)", weight: 25 },
        { id: "c3", name: "Velocity", weight: 25 },
        { id: "c4", name: "Control / flexibility", weight: 20 },
      ],
      maturityScore: 84,
    },
  },
];
