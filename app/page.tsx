import Link from "next/link";
import { redirect } from "next/navigation";
import { Button } from "@/components/ui/button";
import { getCurrentUser } from "@/lib/demo";
import {
  ArrowRight,
  Sparkles,
  BarChart3,
  FileCheck,
  ListChecks,
  Scale,
  BookOpen,
} from "lucide-react";

export default async function HomePage() {
  const { data: { user } } = await getCurrentUser();
  if (user) redirect("/dashboard");

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Background: hero only */}
      <div
        className="fixed inset-0 bg-hero hero-gradient pointer-events-none z-0"
        aria-hidden
      />
      <div className="noise-overlay fixed inset-0 z-0" aria-hidden />

      {/* Nav */}
      <header className="relative z-10 flex items-center justify-between px-4 py-4 sm:px-6 sm:py-5 md:px-10 gap-2 min-w-0">
        <Link
          href="/"
          className="font-display text-base sm:text-lg font-semibold tracking-tight text-foreground hover:text-primary transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background rounded-md truncate min-w-0"
        >
          Decidr
        </Link>
        <nav className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <Button asChild variant="ghost" size="sm">
            <Link href="/login">Sign in</Link>
          </Button>
          {process.env.NEXT_PUBLIC_DEMO_MODE === "true" ? (
            <form action="/api/auth/demo" method="POST">
              <Button type="submit" size="sm" className="gap-1.5">
                Try demo
                <ArrowRight className="w-3.5 h-3.5" />
              </Button>
            </form>
          ) : (
            <Button asChild size="sm" className="gap-1.5">
              <Link href="/signup">
                Get started
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </Button>
          )}
        </nav>
      </header>

      <main className="relative z-10 flex-1">
        {/* Hero */}
        <section className="px-4 pt-10 pb-20 sm:px-6 sm:pt-12 sm:pb-24 md:pt-20 md:pb-32 lg:px-10">
          <div className="mx-auto max-w-6xl flex flex-col lg:flex-row lg:items-center lg:justify-between lg:gap-16">
            <div className="max-w-2xl">
              <p className="mb-4 text-xs font-medium uppercase tracking-[0.2em] text-primary/90">
                Decision intelligence
              </p>
              <h1 className="font-display text-3xl font-bold leading-[1.06] tracking-tight text-foreground sm:text-5xl md:text-6xl lg:text-7xl">
                Decisions,{" "}
                <span className="text-primary">decoded.</span>
              </h1>
              <p className="mt-6 text-lg text-muted-foreground leading-relaxed sm:text-xl max-w-lg">
                Turn gut feel into weighted matrices. Add options and criteria—get
                explainable scores and a clear recommendation.
              </p>
              <div className="mt-10 flex flex-wrap gap-3">
                {process.env.NEXT_PUBLIC_DEMO_MODE === "true" && (
                  <form action="/api/auth/demo" method="POST" className="contents">
                    <Button type="submit" size="lg" className="gap-2">
                      Try demo
                      <ArrowRight className="w-4 h-4" />
                    </Button>
                  </form>
                )}
                <Button asChild size="lg" variant="outline" className="gap-2">
                  <Link href="/signup">
                    Get started
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </Button>
              </div>
            </div>
            {/* Matrix visual */}
            <div className="mt-16 flex justify-center lg:mt-0 lg:shrink-0">
              <div className="matrix-visual scale-110 lg:scale-100">
                {Array.from({ length: 16 }).map((_, i) => (
                  <div
                    key={i}
                    className={`matrix-cell ${i === 3 ? "matrix-cell-highlight" : ""}`}
                  />
                ))}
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
              <div className="bento-card flex flex-col gap-3 p-6">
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
              <div className="bento-card flex flex-col gap-3 p-6">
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
              Start with a demo or create an account—no credit card required.
            </p>
            <div className="mt-10 flex flex-wrap justify-center gap-3">
              {process.env.NEXT_PUBLIC_DEMO_MODE === "true" && (
                <form action="/api/auth/demo" method="POST" className="contents">
                  <Button type="submit" size="lg" className="gap-2 shadow-lg shadow-primary/20 hover:shadow-primary/25 transition-shadow">
                    Try demo
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </form>
              )}
              <Button asChild size="lg" variant="outline" className="gap-2 border-border hover:bg-muted/50">
                <Link href="/signup">
                  Get started
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </Button>
              <Button asChild variant="ghost" size="lg" className="text-muted-foreground hover:text-foreground">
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
            <div className="flex flex-wrap justify-center gap-6 sm:gap-8 text-sm">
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
