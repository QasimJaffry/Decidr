import Link from "next/link";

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
        className="absolute top-6 left-6 z-10 font-display text-sm font-semibold text-muted-foreground hover:text-foreground transition-colors rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
      >
        ← Decidr
      </Link>
      <div className="relative z-10 w-full max-w-md">
        {children}
      </div>
    </div>
  );
}
