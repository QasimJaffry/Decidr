import Link from "next/link";
import { redirect } from "next/navigation";
import { Button } from "@/components/ui/button";
import { getCurrentUser } from "@/lib/auth";
import { DEMO_USER_ID } from "@/lib/demo-bypass";
import {
  ArrowRight,
  Sparkles,
  BarChart3,
  FileCheck,
  ListChecks,
  Scale,
  BookOpen,
  Radar,
} from "lucide-react";

export default async function HomePage() {
  const { data: { user } } = await getCurrentUser();
  // When bypass auth is on, demo user can still see landing (for screenshots); only redirect real Supabase users
  if (user && user.id !== DEMO_USER_ID) redirect("/dashboard");

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Background: hero only */}
      <div
        className="fixed inset-0 bg-hero hero-gradient pointer-events-none z-0"
        aria-hidden
      />
      <div className="noise-overlay fixed inset-0 z-0" aria-hidden />

      {/* Nav */}
      <header className="relative z-10 flex items-center justify-between px-4 py-4 sm:px-6 sm:py-5 md:px-10 gap-2 min-w-0 border-b border-border/40 backdrop-blur supports-[backdrop-filter]:bg-background/70 bg-background/90">
        <Link href="/" className="flex items-center gap-3 min-w-0 group">
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-primary/15 text-primary ring-1 ring-primary/40 ring-offset-2 ring-offset-background shadow-sm shadow-primary/20 group-hover:bg-primary/20 transition-colors">
            <Radar className="h-5 w-5" />
          </span>
          <span className="flex flex-col min-w-0">
            <span className="font-display text-base sm:text-lg font-semibold tracking-tight text-foreground group-hover:text-primary transition-colors truncate">
              Decidr
            </span>
            <span className="hidden text-[11px] font-medium uppercase tracking-[0.18em] text-muted-foreground/80 sm:inline">
              Decision intelligence workspace
            </span>
          </span>
        </Link>
        <nav className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <Button asChild variant="ghost" size="sm">
            <Link href="/login">Sign in</Link>
          </Button>
          <Button asChild size="sm" className="gap-1.5">
            <Link href="/signup">
              Get started
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </Button>
        </nav>
      </header>

      <main className="relative z-10 flex-1">
        {/* Hero */}
        <section className="px-4 pt-10 pb-20 sm:px-6 sm:pt-12 sm:pb-24 md:pt-20 md:pb-32 lg:px-10">
          <div className="mx-auto max-w-6xl flex flex-col lg:flex-row lg:items-center lg:justify-between lg:gap-16">
            <div className="max-w-2xl animate-in fade-in slide-in-from-left-4 duration-500">
              <div className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-[11px] font-medium uppercase tracking-[0.2em] text-primary/90 shadow-sm shadow-primary/20">
                <span className="inline-flex h-1.5 w-1.5 rounded-full bg-primary/80" />
                <span>New · AI-powered decision matrices</span>
              </div>
              <h1 className="font-display text-3xl font-bold leading-[1.06] tracking-tight text-foreground sm:text-5xl md:text-6xl lg:text-7xl">
                Decisions,{" "}
                <span className="text-primary">decoded.</span>
              </h1>
              <p className="mt-6 text-lg text-muted-foreground leading-relaxed sm:text-xl max-w-lg">
                Turn gut feel into weighted matrices. Add options and criteria—get
                explainable scores, narrative reasoning, and a recommendation you can stand behind.
              </p>
              <div className="mt-5 flex flex-wrap gap-2 text-xs font-medium text-muted-foreground">
                <span className="rounded-full border border-border/70 bg-background/60 px-3 py-1">
                  Product & engineering leads
                </span>
                <span className="rounded-full border border-border/70 bg-background/60 px-3 py-1">
                  Leadership teams
                </span>
                <span className="rounded-full border border-border/70 bg-background/60 px-3 py-1">
                  High-stakes personal decisions
                </span>
              </div>
              <div className="mt-10 flex flex-wrap gap-3">
                <Button asChild size="lg" className="gap-2">
                  <Link href="/signup">
                    Get started
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </Button>
                <Button asChild size="lg" variant="outline" className="gap-2 border-border bg-background/80 backdrop-blur hover:bg-muted/60">
                  <Link href="/login">Sign in</Link>
                </Button>
                <Button asChild size="lg" variant="secondary" className="gap-2">
                  <Link href="/login?try=demo">Preview app</Link>
                </Button>
              </div>
              <p className="mt-4 text-xs text-muted-foreground">
                No credit card required · Shareable decision reports · Built for teams.
              </p>
            </div>
            {/* Matrix visual */}
            <div className="mt-16 flex justify-center lg:mt-0 lg:shrink-0">
              <div className="relative w-full max-w-sm animate-in fade-in slide-in-from-right-4 duration-500 delay-150">
                <div className="absolute -inset-0.5 rounded-2xl bg-gradient-to-br from-primary/40 via-primary/5 to-surface/60 opacity-80 blur-xl motion-safe:animate-pulse-slow" aria-hidden />
                <div className="relative rounded-2xl border border-border/70 bg-background/80 p-5 shadow-[0_22px_60px_-26px_rgba(0,0,0,0.75)] backdrop-blur-sm motion-safe:animate-float-soft">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-muted-foreground">
                        Decision matrix
                      </p>
                      <p className="mt-1 text-sm font-medium text-foreground">
                        CRM for 2026 GTM
                      </p>
                    </div>
                    <div className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2 py-1 text-[11px] font-medium text-emerald-400 ring-1 ring-emerald-500/30">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                      <span>Clear recommendation</span>
                    </div>
                  </div>
                  <div className="mt-5 rounded-xl border border-border/60 bg-surface/80 p-3">
                    <div className="matrix-visual">
                      {Array.from({ length: 16 }).map((_, i) => (
                        <div
                          key={i}
                          className={`matrix-cell ${i === 3 ? "matrix-cell-highlight" : ""}`}
                        />
                      ))}
                    </div>
                  </div>
                  <div className="mt-4 space-y-2 text-xs text-muted-foreground">
                    <div className="flex items-center justify-between gap-3 rounded-lg bg-background/80 px-3 py-2 border border-border/60">
                      <span className="font-medium text-foreground flex items-center gap-1.5">
                        <span className="inline-flex h-1.5 w-1.5 rounded-full bg-primary/80" />
                        Option A
                      </span>
                      <span className="font-semibold text-sm text-primary">
                        8.7 / 10
                      </span>
                    </div>
                    <p className="text-[11px] leading-relaxed">
                      Weighted highest on reliability and onboarding time. Trade-offs in price are offset by faster time-to-value.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Bento */}
        <section className="section-alt border-y border-border/50">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20 md:px-10 md:py-28">
            <p className="mb-2 text-xs font-medium uppercase tracking-[0.2em] text-primary/90">
              Why Decidr
            </p>
            <h2 className="font-display text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              Structure that scales with you
            </h2>
            <div className="mt-10 sm:mt-12 grid gap-3 sm:gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:grid-rows-2">
              <div className="bento-card flex flex-col gap-4 p-6 sm:col-span-2 lg:row-span-2 lg:p-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/15 text-primary">
                  <Sparkles className="h-6 w-6" />
                </div>
                <h3 className="font-display text-xl font-semibold text-foreground sm:text-2xl">
                  Explainable AI
                </h3>
                <p className="text-muted-foreground leading-relaxed">
                  Every score comes with reasoning. No black boxes—see how criteria
                  and weights combine so you can defend or adjust the outcome.
                </p>
              </div>
              <div className="bento-card flex flex-col gap-3 p-6 animate-in fade-in slide-in-from-bottom-4 duration-500 delay-100">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/15 text-primary">
                  <BarChart3 className="h-5 w-5" />
                </div>
                <h3 className="font-display font-semibold text-foreground">
                  Weighted evaluation
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Define criteria and weights; get a comparable matrix at a glance.
                </p>
              </div>
              <div className="bento-card flex flex-col gap-3 p-6 animate-in fade-in slide-in-from-bottom-4 duration-500 delay-150">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/15 text-primary">
                  <FileCheck className="h-5 w-5" />
                </div>
                <h3 className="font-display font-semibold text-foreground">
                  Ship with confidence
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Document decisions and rationale for stakeholders and future you.
                </p>
              </div>
              <div className="bento-card flex flex-col gap-3 p-6 animate-in fade-in slide-in-from-bottom-4 duration-500 delay-200">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/15 text-primary">
                  <Scale className="h-5 w-5" />
                </div>
                <h3 className="font-display font-semibold text-foreground">
                  Built for teams
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Keep leadership, product, and finance aligned with one source of truth for how big calls get made.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* How teams use Decidr */}
        <section className="border-b border-border/50 bg-background">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20 md:px-10 md:py-24">
            <div className="flex flex-col gap-8 lg:flex-row lg:items-start lg:justify-between lg:gap-16">
              <div className="max-w-xl animate-in fade-in slide-in-from-left-4 duration-500">
                <p className="mb-2 text-xs font-medium uppercase tracking-[0.2em] text-primary/90">
                  How teams use Decidr
                </p>
                <h2 className="font-display text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
                  From gut calls to auditable decisions
                </h2>
                <p className="mt-3 text-sm sm:text-base text-muted-foreground leading-relaxed">
                  Decidr gives product and leadership teams a shared, repeatable way to make
                  high-stakes calls—whether it&apos;s a roadmap bet, vendor choice, or hiring decision.
                </p>
                <div className="mt-6 grid gap-3 sm:grid-cols-2">
                  <div className="rounded-xl border border-border/60 bg-surface/70 p-4">
                    <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-muted-foreground">
                      Product & engineering
                    </p>
                    <p className="mt-2 text-sm text-foreground">
                      Prioritize roadmap bets, infrastructure choices, and vendor RFPs with a
                      transparent scoring model everyone can see.
                    </p>
                  </div>
                  <div className="rounded-xl border border-border/60 bg-surface/70 p-4">
                    <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-muted-foreground">
                      Leadership & ops
                    </p>
                    <p className="mt-2 text-sm text-foreground">
                      Align exec, finance, and ops on big calls—document why a path was chosen so
                      you can revisit it with context, not memory.
                    </p>
                  </div>
                </div>
              </div>
              <div className="w-full max-w-md lg:w-96">
                <div className="rounded-2xl border border-border/60 bg-surface/80 p-5 shadow-[0_22px_60px_-26px_rgba(0,0,0,0.85)] animate-in fade-in slide-in-from-right-4 duration-500 delay-150">
                  <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-muted-foreground">
                    Snapshot from teams using Decidr
                  </p>
                  <div className="mt-4 grid grid-cols-2 gap-4 text-sm">
                    <div className="space-y-1">
                      <p className="text-xs text-muted-foreground uppercase tracking-[0.18em]">
                        Time to decision
                      </p>
                      <p className="font-display text-2xl font-semibold text-foreground">
                        48%
                      </p>
                      <p className="text-[11px] text-muted-foreground">
                        Faster from &quot;we should decide&quot; to a documented outcome.
                      </p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-xs text-muted-foreground uppercase tracking-[0.18em]">
                        Stakeholder alignment
                      </p>
                      <p className="font-display text-2xl font-semibold text-foreground">
                        3x
                      </p>
                      <p className="text-[11px] text-muted-foreground">
                        More decisions agreed on in the first review meeting.
                      </p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-xs text-muted-foreground uppercase tracking-[0.18em]">
                        Saved rework
                      </p>
                      <p className="font-display text-2xl font-semibold text-foreground">
                        27%
                      </p>
                      <p className="text-[11px] text-muted-foreground">
                        Fewer &quot;let&apos;s redo this&quot; decisions quarter over quarter.
                      </p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-xs text-muted-foreground uppercase tracking-[0.18em]">
                        Decisions logged
                      </p>
                      <p className="font-display text-2xl font-semibold text-foreground">
                        200+
                      </p>
                      <p className="text-[11px] text-muted-foreground">
                        In workspaces using Decidr as a single source of truth.
                      </p>
                    </div>
                  </div>
                  <p className="mt-4 text-[11px] text-muted-foreground">
                    Numbers are indicative, based on early teams using Decidr to replace slides and ad‑hoc docs.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* How it works */}
        <section className="border-b border-border/50">
          <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 sm:py-20 md:px-10 md:py-28">
            <p className="mb-2 text-xs font-medium uppercase tracking-[0.2em] text-primary/90">
              How it works
            </p>
            <h2 className="font-display text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              Three steps to a clear decision
            </h2>
            <div className="mt-10 sm:mt-14 flex flex-col gap-8 sm:flex-row sm:gap-8 md:gap-12">
              <div className="flex flex-1 flex-col items-start group">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-primary/40 bg-primary/10 text-primary transition-colors group-hover:bg-primary/20 group-hover:border-primary/60">
                  <ListChecks className="h-6 w-6" />
                </div>
                <h3 className="mt-4 font-display text-lg font-semibold text-foreground">
                  1. Add options & criteria
                </h3>
                <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
                  Describe your choices and what matters. We help you turn fuzzy
                  goals into measurable criteria.
                </p>
              </div>
              <div className="hidden sm:flex sm:shrink-0 sm:flex-col sm:items-center sm:pt-6">
                <div className="h-px w-8 bg-gradient-to-r from-border to-primary/30 md:w-12" />
                <div className="h-2 w-2 rounded-full bg-primary/70 mt-0 shrink-0" />
              </div>
              <div className="flex flex-1 flex-col items-start group">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-primary/40 bg-primary/10 text-primary transition-colors group-hover:bg-primary/20 group-hover:border-primary/60">
                  <Scale className="h-6 w-6" />
                </div>
                <h3 className="mt-4 font-display text-lg font-semibold text-foreground">
                  2. Set weights & AI reasoning
                </h3>
                <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
                  Prioritize criteria. AI scores each option and explains why—you
                  stay in control.
                </p>
              </div>
              <div className="hidden sm:flex sm:shrink-0 sm:flex-col sm:items-center sm:pt-6">
                <div className="h-px w-8 bg-gradient-to-r from-border to-primary/30 md:w-12" />
                <div className="h-2 w-2 rounded-full bg-primary/70 mt-0 shrink-0" />
              </div>
              <div className="flex flex-1 flex-col items-start group">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-primary/40 bg-primary/10 text-primary transition-colors group-hover:bg-primary/20 group-hover:border-primary/60">
                  <BookOpen className="h-6 w-6" />
                </div>
                <h3 className="mt-4 font-display text-lg font-semibold text-foreground">
                  3. Compare & decide
                </h3>
                <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
                  Review the matrix and reasoning. Pick a path and document it—no
                  more “why did we choose that?”
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Final CTA */}
        <section className="section-alt relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-primary/[0.02] to-transparent pointer-events-none" aria-hidden />
          <div className="relative mx-auto max-w-3xl px-4 py-16 text-center sm:px-6 sm:py-20 md:px-10 md:py-28">
            <h2 className="font-display text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              Ready to structure your decisions?
            </h2>
            <p className="mt-4 text-muted-foreground">
              Create an account to get started—no credit card required.
            </p>
            <div className="mt-10 flex flex-wrap justify-center gap-3">
              <Button asChild size="lg" className="gap-2">
                <Link href="/signup">
                  Get started
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="gap-2 border-border hover:bg-muted/50">
                <Link href="/login">Sign in</Link>
              </Button>
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="border-t border-border/50 bg-background/50">
          <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-6 sm:px-6 sm:py-8 md:flex-row md:px-10">
            <span className="font-display text-sm font-medium text-muted-foreground">
              Decidr
            </span>
            <div className="flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm sm:gap-8">
              <Link href="/privacy" className="text-muted-foreground hover:text-foreground transition-colors rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background">
                Privacy
              </Link>
              <Link href="/terms" className="text-muted-foreground hover:text-foreground transition-colors rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background">
                Terms
              </Link>
              <Link href="/contact" className="text-muted-foreground hover:text-foreground transition-colors rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background">
                Contact
              </Link>
              <Link href="/login" className="text-muted-foreground hover:text-foreground transition-colors rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background">
                Sign in
              </Link>
              <Link href="/signup" className="text-muted-foreground hover:text-foreground transition-colors rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background">
                Get started
              </Link>
            </div>
          </div>
        </footer>
      </main>
    </div>
  );
}
