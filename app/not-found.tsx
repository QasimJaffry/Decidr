import Link from "next/link";
import { Button } from "@/components/ui/button";
import { FileQuestion, Radar } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background px-6">
      <div className="fixed inset-0 bg-hero hero-gradient pointer-events-none z-0" aria-hidden />
      <div className="relative z-10 flex flex-col items-center text-center max-w-md">
        <div className="mb-6 flex flex-col items-center gap-3">
          <div className="inline-flex items-center gap-2 rounded-full border border-border/60 bg-background/80 px-3 py-1 text-[11px] text-muted-foreground">
            <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-primary/15 text-primary">
              <Radar className="h-3.5 w-3.5" />
            </span>
            <span className="font-medium uppercase tracking-[0.18em]">Decidr workspace</span>
          </div>
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
            <FileQuestion className="h-8 w-8" />
          </div>
        </div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Page not found
        </h1>
        <p className="mt-2 text-muted-foreground">
          The page you’re looking for doesn’t exist or was moved.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button asChild size="lg" className="gap-2">
            <Link href="/">Go home</Link>
          </Button>
          <Button asChild variant="outline" size="lg">
            <Link href="/dashboard">Dashboard</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
