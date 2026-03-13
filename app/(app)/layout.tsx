import { redirect } from "next/navigation";
import Link from "next/link";
import { AppNav } from "@/components/app-nav";
import { getCurrentUser } from "@/lib/auth";
import { Radar } from "lucide-react";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { data: { user } } = await getCurrentUser();
  if (!user) redirect("/login");

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <header className="sticky top-0 z-50 h-14 border-b border-border bg-background/95 backdrop-blur-sm no-print">
        <div className="mx-auto flex h-full max-w-5xl items-center justify-between gap-2 px-3 sm:px-4 md:px-6">
          <Link href="/dashboard" className="flex items-center gap-2 min-w-0">
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-primary/15 text-primary border border-primary/30">
              <Radar className="h-4 w-4" />
            </span>
            <span className="flex items-baseline gap-2 min-w-0">
              <span className="font-display text-sm font-semibold tracking-tight text-foreground truncate">
                Decidr
              </span>
              <span className="hidden text-[11px] text-muted-foreground/80 sm:inline">
                Decision workspace
              </span>
            </span>
          </Link>
          <AppNav userEmail={user.email ?? ""} />
        </div>
      </header>
      <main className="flex-1 min-h-0 overflow-auto">
        <div className="mx-auto max-w-5xl px-3 py-4 sm:px-4 sm:py-5 md:px-6 md:py-6">
          {children}
        </div>
      </main>
    </div>
  );
}
