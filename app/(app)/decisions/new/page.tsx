"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Plus, Trash2, Sparkles, ArrowRight, ArrowLeft, Loader2 } from "lucide-react";
import { toast } from "sonner";
import type { DecisionDomain, Criterion, DecisionOption } from "@/types";

const DOMAINS: { value: DecisionDomain; label: string }[] = [
  { value: "engineering", label: "Engineering" },
  { value: "startup", label: "Startup" },
  { value: "hiring", label: "Hiring" },
  { value: "general", label: "General" },
];

const TEMPLATES: Record<
  string,
  {
    label: string;
    problemStatement: string;
    domain: DecisionDomain;
    constraints?: string;
    riskTolerance: number;
    options: { name: string }[];
    criteria: { name: string; weight: number }[];
  }
> = {
  crm: {
    label: "Choose a CRM",
    problemStatement: "Choose a CRM for our 2025 GTM motion",
    domain: "startup",
    constraints: "Budget under $800/month. Team of 10 sellers and 3 CS reps.",
    riskTolerance: 40,
    options: [
      { name: "HubSpot" },
      { name: "Salesforce" },
      { name: "Pipedrive" },
    ],
    criteria: [
      { name: "Time to implement", weight: 30 },
      { name: "Reporting & analytics", weight: 25 },
      { name: "Sales team adoption", weight: 25 },
      { name: "Total cost of ownership", weight: 20 },
    ],
  },
  cloud: {
    label: "Pick a cloud provider",
    problemStatement: "Select a cloud provider for our new data platform",
    domain: "engineering",
    constraints: "We expect to scale to petabyte-scale analytics within 18 months.",
    riskTolerance: 50,
    options: [
      { name: "AWS" },
      { name: "GCP" },
      { name: "Azure" },
    ],
    criteria: [
      { name: "Managed data services", weight: 30 },
      { name: "Cost predictability", weight: 20 },
      { name: "Existing team experience", weight: 25 },
      { name: "Ecosystem & tooling", weight: 25 },
    ],
  },
  hire: {
    label: "Senior hire",
    problemStatement: "Decide between candidates for Senior Product Manager",
    domain: "hiring",
    constraints: "We need someone who can own a 0→1 area with strong cross-functional leadership.",
    riskTolerance: 35,
    options: [
      { name: "Candidate A" },
      { name: "Candidate B" },
      { name: "Candidate C" },
    ],
    criteria: [
      { name: "Product sense", weight: 30 },
      { name: "Execution & ownership", weight: 25 },
      { name: "Stakeholder management", weight: 25 },
      { name: "Domain experience", weight: 20 },
    ],
  },
};

function generateId() {
  return Math.random().toString(36).slice(2, 11);
}

export default function NewDecisionPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [step, setStep] = useState(0);
  const [extracting, setExtracting] = useState(false);
  const [generatingCriteria, setGeneratingCriteria] = useState(false);
  const [loading, setLoading] = useState(false);

  const [description, setDescription] = useState("");

  const [problemStatement, setProblemStatement] = useState("");
  const [domain, setDomain] = useState<DecisionDomain>("general");
  const [constraints, setConstraints] = useState("");
  const [riskTolerance, setRiskTolerance] = useState([50]);

  const [options, setOptions] = useState<DecisionOption[]>([
    { id: generateId(), name: "" },
    { id: generateId(), name: "" },
  ]);

  const [criteria, setCriteria] = useState<Criterion[]>([
    { id: generateId(), name: "", weight: 34 },
    { id: generateId(), name: "", weight: 33 },
    { id: generateId(), name: "", weight: 33 },
  ]);

  const [appliedTemplateKey, setAppliedTemplateKey] = useState<string | null>(null);

  const applyTemplate = (key: string) => {
    const tpl = TEMPLATES[key];
    if (!tpl) return;
    setAppliedTemplateKey(key);
    setProblemStatement(tpl.problemStatement);
    setDomain(tpl.domain);
    setConstraints(tpl.constraints ?? "");
    setRiskTolerance([tpl.riskTolerance]);
    setOptions(
      tpl.options.map((o) => ({
        id: generateId(),
        name: o.name,
      }))
    );
    setCriteria(
      tpl.criteria.map((c) => ({
        id: generateId(),
        name: c.name,
        weight: c.weight,
      }))
    );
    setStep(1);
  };

  useEffect(() => {
    const key = searchParams.get("template");
    if (key && !appliedTemplateKey && TEMPLATES[key]) {
      applyTemplate(key);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams, appliedTemplateKey]);

  const addOption = () => setOptions((o) => [...o, { id: generateId(), name: "" }]);
  const removeOption = (id: string) => {
    if (options.length <= 2) return;
    setOptions((o) => o.filter((x) => x.id !== id));
  };
  const updateOption = (id: string, name: string) => {
    setOptions((o) => o.map((x) => (x.id === id ? { ...x, name } : x)));
  };

  const addCriterion = () =>
    setCriteria((c) => [...c, { id: generateId(), name: "", weight: 100 / (criteria.length + 1) }]);
  const removeCriterion = (id: string) => {
    if (criteria.length <= 1) return;
    setCriteria((c) => c.filter((x) => x.id !== id));
  };
  const updateCriterion = (id: string, updates: Partial<Criterion>) => {
    setCriteria((c) => c.map((x) => (x.id === id ? { ...x, ...updates } : x)));
  };

  const totalWeight = criteria.reduce((s, c) => s + c.weight, 0);
  const handleGenerateCriteria = async () => {
    if (!problemStatement.trim() || options.filter((o) => o.name.trim()).length < 2) {
      toast.error("Add problem and at least 2 options first.");
      return;
    }
    setGeneratingCriteria(true);
    try {
      const res = await fetch("/api/decisions/extract-criteria", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          problemStatement: problemStatement.trim(),
          domain,
          options: options.filter((o) => o.name.trim()).map((o) => ({ id: o.id, name: o.name.trim() })),
        }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Failed to generate");
      }
      const data = await res.json();
      if (data.criteria?.length) {
        setCriteria(
          data.criteria.map((c: { id: string; name: string; weight: number }) => ({
            id: c.id || generateId(),
            name: c.name || "",
            weight: c.weight || 33,
          }))
        );
        toast.success("Criteria generated. Adjust weights as needed.");
      }
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to generate criteria");
    } finally {
      setGeneratingCriteria(false);
    }
  };
  const normalizeWeights = () => {
    if (totalWeight === 0) return;
    setCriteria((c) =>
      c.map((x) => ({ ...x, weight: Math.round((x.weight / totalWeight) * 100) }))
    );
  };

  const handleExtract = async () => {
    if (description.trim().length < 10) {
      toast.error("Describe your decision in at least 10 characters.");
      return;
    }
    setExtracting(true);
    try {
      const res = await fetch("/api/decisions/extract", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ description: description.trim() }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Extraction failed");
      }
      const data = await res.json();
      setProblemStatement(data.problemStatement || "");
      setDomain(data.domain || "general");
      setConstraints(data.constraints || "");
      setOptions(
        (data.options || []).map((o: { name: string; description?: string }) => ({
          id: generateId(),
          name: o.name || "",
          description: o.description,
        }))
      );
      if ((data.options || []).length < 2) {
        setOptions((o) => [...o, { id: generateId(), name: "" }]);
      }
      setCriteria(
        (data.criteria || []).map((c: { name: string; weight: number }) => ({
          id: generateId(),
          name: c.name || "",
          weight: c.weight || Math.round(100 / (data.criteria?.length || 3)),
        }))
      );
      if ((data.criteria || []).length < 1) {
        setCriteria([
          { id: generateId(), name: "Feasibility", weight: 34 },
          { id: generateId(), name: "Impact", weight: 33 },
          { id: generateId(), name: "Cost", weight: 33 },
        ]);
      }
      const total = data.criteria?.reduce((s: number, c: { weight?: number }) => s + (c.weight || 0), 0) || 100;
      if (total !== 100 && data.criteria?.length) {
        setCriteria((c) =>
          c.map((x) => ({ ...x, weight: Math.round((x.weight / total) * 100) }))
        );
      }
      setStep(1);
      toast.success("Structure generated. Refine below and continue.");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Extraction failed");
    } finally {
      setExtracting(false);
    }
  };

  const canStep2 =
    problemStatement.trim().length > 0 &&
    options.every((o) => o.name.trim().length > 0) &&
    options.length >= 2;
  const canStep3 =
    criteria.every((c) => c.name.trim().length > 0) &&
    criteria.length >= 1 &&
    Math.abs(totalWeight - 100) < 1;

  const handleEvaluate = async () => {
    if (!canStep2 || !canStep3) return;
    setLoading(true);
    try {
      const res = await fetch("/api/decisions/evaluate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          problemStatement: problemStatement.trim(),
          domain,
          constraints: constraints.trim() || undefined,
          riskTolerance: riskTolerance[0],
          options: options.map((o) => ({ ...o, name: o.name.trim() })),
          criteria: criteria.map((c) => ({ ...c, name: c.name.trim(), weight: Math.round(c.weight) })),
        }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || res.statusText);
      }
      const result = await res.json();

      const saveRes = await fetch("/api/decisions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          problem_statement: problemStatement.trim(),
          domain,
          constraints: constraints.trim() || null,
          risk_tolerance: riskTolerance[0],
          options: options.map((o) => ({ ...o, name: o.name.trim() })),
          criteria: criteria.map((c) => ({ ...c, name: c.name.trim(), weight: Math.round(c.weight) })),
          result,
        }),
      });
      if (!saveRes.ok) {
        const data = await saveRes.json().catch(() => ({}));
        throw new Error(data.error || "Failed to save");
      }
      const record = await saveRes.json();
      toast.success("Decision saved!");
      router.push(`/decisions/${record.id}`);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Evaluation failed");
    } finally {
      setLoading(false);
    }
  };

  const steps = [
    { n: 0, label: "Describe" },
    { n: 1, label: "Context" },
    { n: 2, label: "Options" },
    { n: 3, label: "Criteria" },
  ];

  return (
    <div className="mx-auto max-w-4xl space-y-5 pb-6">
      <header className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
            New decision
          </h1>
          <p className="text-xs text-muted-foreground">
            Capture the problem, options, and criteria, then run a weighted evaluation.
          </p>
        </div>
        <div className="hidden sm:flex flex-col items-end text-[11px] text-muted-foreground">
          <span className="font-mono tabular-nums">
            Step {step + 1} of {steps.length}
          </span>
        </div>
      </header>

      <div className="flex flex-col gap-4 lg:flex-row lg:items-start">
        <div className="flex-1 space-y-4">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-4">
            <div className="flex gap-1 p-1 rounded-lg bg-muted/40 border border-border/60 w-full sm:w-fit overflow-x-auto">
              {steps.map((s) => (
                <Button
                  key={s.n}
                  variant={step === s.n ? "default" : "ghost"}
                  size="sm"
                  onClick={() => setStep(s.n)}
                  className={`shrink-0 rounded-lg px-3 ${
                    step === s.n ? "" : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <span className="mr-1 text-[11px] text-muted-foreground">{s.n + 1}</span>
                  {s.label}
                </Button>
              ))}
            </div>
            <span className="text-xs text-muted-foreground tabular-nums sm:shrink-0 sm:hidden">
              Step {step + 1} of {steps.length}
            </span>
          </div>

          <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
            <span>Templates:</span>
            <div className="flex flex-wrap gap-1.5">
              {Object.entries(TEMPLATES).map(([key, tpl]) => (
                <Button
                  key={key}
                  type="button"
                  variant={appliedTemplateKey === key ? "default" : "outline"}
                  size="xs"
                  className="rounded-full px-3"
                  onClick={() => applyTemplate(key)}
                >
                  {tpl.label}
                </Button>
              ))}
            </div>
          </div>

          {/* Step 0: Describe your decision (conversational) */}
          {step === 0 && (
            <Card className="border-border/60">
              <CardHeader>
                <CardTitle className="font-display flex items-center gap-2 text-base">
                  <Sparkles className="h-4 w-4 text-primary" />
                  Describe your decision
                </CardTitle>
                <CardDescription>
                  Write a few sentences. We&apos;ll extract the problem, options, and criteria for you.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <textarea
                  placeholder="e.g. I'm deciding between PostgreSQL, ClickHouse, and BigQuery for our analytics service. Budget under $500/mo. I care about cost, query performance, and how much ops we'll need."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full min-h-[140px] rounded-lg border border-input bg-background px-3 py-2.5 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 focus:ring-offset-background resize-none text-sm"
                  disabled={extracting}
                />
                <div className="flex flex-col sm:flex-row gap-2">
                  <Button
                    onClick={handleExtract}
                    disabled={extracting || description.trim().length < 10}
                    className="gap-2"
                  >
                    {extracting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Generating…
                      </>
                    ) : (
                      <>
                        <Sparkles className="h-4 w-4" />
                        Generate structure
                      </>
                    )}
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => setStep(1)}
                    className="gap-2"
                  >
                    Skip, I&apos;ll fill manually
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {step === 1 && (
            <Card className="border-border/60">
              <CardHeader>
                <CardTitle className="font-display text-base">Problem & context</CardTitle>
                <CardDescription>Define the decision and constraints.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="space-y-2">
                  <Label>Problem statement</Label>
                  <Input
                    placeholder="e.g. Choose a database for the new service"
                    value={problemStatement}
                    onChange={(e) => setProblemStatement(e.target.value)}
                  />
                  <p className="text-xs text-muted-foreground">
                    {domain === "engineering" && "Engineering decisions often include: Cost, Performance, Maintainability"}
                    {domain === "startup" && "Startup decisions often include: Impact, Speed, Resource cost"}
                    {domain === "hiring" && "Hiring decisions often include: Skills fit, Culture, Growth potential"}
                    {domain === "general" && "Consider: Impact, Effort, Risk, Cost"}
                  </p>
                </div>
                <div className="space-y-2">
                  <Label>Domain</Label>
                  <Select value={domain} onValueChange={(v) => setDomain(v as DecisionDomain)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {DOMAINS.map((d) => (
                        <SelectItem key={d.value} value={d.value}>
                          {d.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Constraints (optional)</Label>
                  <Input
                    placeholder="Budget, timeline, team size..."
                    value={constraints}
                    onChange={(e) => setConstraints(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Risk tolerance: {riskTolerance[0]}%</Label>
                  <Slider
                    value={riskTolerance}
                    onValueChange={setRiskTolerance}
                    min={0}
                    max={100}
                    step={5}
                  />
                </div>
                <div className="flex gap-2 pt-2">
                  <Button variant="outline" onClick={() => setStep(0)} className="gap-1">
                    <ArrowLeft className="h-4 w-4" />
                    Back
                  </Button>
                  <Button onClick={() => setStep(2)} disabled={!canStep2} className="gap-1">
                    Next: Options
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {step === 2 && (
            <Card className="border-border/60">
              <CardHeader>
                <CardTitle className="font-display text-base">Options</CardTitle>
                <CardDescription>At least 2 options to compare.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {options.map((opt) => (
                  <div key={opt.id} className="flex gap-2">
                    <Input
                      placeholder="Option name"
                      value={opt.name}
                      onChange={(e) => updateOption(opt.id, e.target.value)}
                      className="flex-1 min-h-[44px]"
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => removeOption(opt.id)}
                      disabled={options.length <= 2}
                      className="shrink-0"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
                <Button type="button" variant="outline" onClick={addOption} className="w-full sm:w-auto">
                  <Plus className="mr-2 h-4 w-4" /> Add option
                </Button>
                <div className="flex gap-2 pt-2">
                  <Button variant="outline" onClick={() => setStep(1)} className="gap-1">
                    <ArrowLeft className="h-4 w-4" />
                    Back
                  </Button>
                  <Button onClick={() => setStep(3)} disabled={!canStep2} className="gap-1">
                    Next: Criteria
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {step === 3 && (
            <Card className="border-border/60">
              <CardHeader>
                <CardTitle className="font-display text-base">Criteria & weights</CardTitle>
                <CardDescription>Weights will be normalized to 100%.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleGenerateCriteria}
                  disabled={generatingCriteria || !problemStatement.trim() || options.filter((o) => o.name.trim()).length < 2}
                  className="gap-2 w-full sm:w-auto"
                >
                  {generatingCriteria ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Generating…
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4" />
                      Generate criteria from problem
                    </>
                  )}
                </Button>
                {criteria.map((c) => (
                  <div key={c.id} className="flex flex-col gap-2 sm:flex-row sm:items-center">
                    <Input
                      placeholder="Criterion name"
                      value={c.name}
                      onChange={(e) => updateCriterion(c.id, { name: e.target.value })}
                      className="flex-1 min-h-[44px]"
                    />
                    <div className="flex items-center gap-2">
                      <Slider
                        value={[c.weight]}
                        onValueChange={([v]) => updateCriterion(c.id, { weight: v })}
                        min={0}
                        max={100}
                        step={5}
                        className="w-24 sm:w-28"
                      />
                      <span className="w-10 text-sm tabular-nums">{c.weight}</span>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => removeCriterion(c.id)}
                      disabled={criteria.length <= 1}
                      className="shrink-0"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-sm text-muted-foreground">
                    Total: <span className={`font-medium ${Math.abs(totalWeight - 100) < 1 ? "text-primary" : "text-destructive"}`}>{totalWeight.toFixed(0)}%</span>
                    {Math.abs(totalWeight - 100) >= 1 && totalWeight >= 95 && totalWeight <= 105 && (
                      <span className="ml-1 text-destructive">— almost there</span>
                    )}
                  </p>
                  <Button type="button" variant="outline" size="sm" onClick={normalizeWeights}>
                    Normalize to 100%
                  </Button>
                  {criteria.length < 3 && (
                    <p className="text-xs text-muted-foreground w-full">3+ criteria improve evaluation confidence.</p>
                  )}
                </div>
                <div className="flex gap-2 pt-4">
                  <Button variant="outline" onClick={() => setStep(2)} className="gap-1">
                    <ArrowLeft className="h-4 w-4" />
                    Back
                  </Button>
                  <Button onClick={handleEvaluate} disabled={!canStep3 || loading} className="gap-1">
                    {loading ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Evaluating…
                      </>
                    ) : (
                      <>
                        Evaluate & save
                        <ArrowRight className="h-4 w-4" />
                      </>
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        <aside className="lg:w-72 shrink-0 space-y-3">
          <Card className="border-border/60 bg-surface/80">
            <CardHeader className="pb-2">
              <CardTitle className="font-display text-sm font-semibold">
                Live summary
              </CardTitle>
              <CardDescription className="text-xs">
                We&apos;ll keep this updated as you fill things in.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 text-xs text-muted-foreground">
              <div>
                <p className="font-medium text-foreground mb-0.5">Problem</p>
                <p className="line-clamp-3">
                  {problemStatement || "Describe what you’re deciding between."}
                </p>
              </div>
              <div>
                <p className="font-medium text-foreground mb-0.5">Options ({options.length})</p>
                <ul className="space-y-0.5">
                  {options.filter((o) => o.name.trim()).slice(0, 3).map((o) => (
                    <li key={o.id} className="truncate">
                      • {o.name}
                    </li>
                  ))}
                  {options.filter((o) => o.name.trim()).length === 0 && (
                    <li className="text-muted-foreground/80">Add at least two options.</li>
                  )}
                </ul>
              </div>
              <div>
                <p className="font-medium text-foreground mb-0.5">Criteria ({criteria.length})</p>
                <ul className="space-y-0.5">
                  {criteria.filter((c) => c.name.trim()).slice(0, 3).map((c) => (
                    <li key={c.id} className="flex justify-between gap-2">
                      <span className="truncate">{c.name}</span>
                      <span className="shrink-0 tabular-nums">{c.weight}%</span>
                    </li>
                  ))}
                  {criteria.filter((c) => c.name.trim()).length === 0 && (
                    <li className="text-muted-foreground/80">Weights will determine the winner.</li>
                  )}
                </ul>
              </div>
              <div className="pt-1 border-t border-border/40">
                <p className="text-[11px]">
                  You can always adjust criteria later using{" "}
                  <span className="font-medium text-foreground">What-if simulation</span> in the
                  results view.
                </p>
              </div>
            </CardContent>
          </Card>
        </aside>
      </div>
    </div>
  );
}
