import { redirect } from "next/navigation";
import Link from "next/link";
import { AppNav } from "@/components/app-nav";
import { getCurrentUser } from "@/lib/demo";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { data: { user } } = await getCurrentUser();
  if (!user) redirect("/login");

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <header className="sticky top-0 z-50 h-16 border-b border-border/60 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80 no-print">
        <div className="container flex h-full items-center justify-between gap-2 sm:gap-4 px-3 sm:px-4 md:px-6 min-w-0">
          <Link
            href="/dashboard"
            className="font-display text-base sm:text-lg font-semibold tracking-tight text-foreground hover:text-primary transition-colors rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background truncate min-w-0"
          >
            Decidr
          </Link>
          <AppNav userEmail={user.email ?? ""} />
        </div>
      </header>
      <main className="flex-1 container px-3 py-5 sm:px-4 sm:py-6 md:px-6 md:py-8 min-h-0 overflow-auto">
        {children}
      </main>
    </div>
  );
}
