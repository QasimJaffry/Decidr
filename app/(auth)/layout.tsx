import Link from "next/link";
import { Radar } from "lucide-react";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="relative min-h-screen flex flex-col items-center justify-center p-4 sm:p-6 bg-background">
      <div className="fixed inset-0 bg-hero hero-gradient pointer-events-none z-0" aria-hidden />
      <Link
        href="/"
        className="absolute top-5 left-5 z-10 inline-flex items-center gap-2 rounded-md px-2 py-1.5 text-xs sm:text-sm text-muted-foreground hover:text-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
      >
        <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-primary/15 text-primary ring-1 ring-primary/40 ring-offset-2 ring-offset-background">
          <Radar className="h-4 w-4" />
        </span>
        <span className="flex flex-col">
          <span className="font-display font-semibold leading-tight">Decidr</span>
          <span className="hidden text-[10px] uppercase tracking-[0.18em] sm:block">
            Decision workspace
          </span>
        </span>
      </Link>
      <div className="relative z-10 w-full max-w-md">
        {children}
      </div>
    </div>
  );
}
