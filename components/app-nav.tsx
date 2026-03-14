"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { createClient } from "@/lib/supabase/client";
import { LayoutDashboard, Plus, GitCompare, LogOut, Menu, HelpCircle } from "lucide-react";

const navLinks = [
  { href: "/dashboard", icon: LayoutDashboard, label: "Dashboard" },
  { href: "/decisions/new", icon: Plus, label: "New decision" },
  { href: "/compare", icon: GitCompare, label: "Compare" },
];

export function AppNav({ userEmail }: { userEmail: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const [sheetOpen, setSheetOpen] = useState(false);

  async function signOut() {
    await fetch("/api/auth/signout", { method: "POST" });
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/");
    router.refresh();
  }

  return (
    <>
      {/* Desktop nav — hidden on mobile */}
      <nav className="hidden md:flex items-center gap-2">
        {navLinks.map(({ href, icon: Icon, label }) => {
          const active = pathname === href;
          return (
            <Button
              key={href}
              variant={active ? "secondary" : "ghost"}
              size="sm"
              asChild
              className={active ? "bg-primary/10 text-primary border border-primary/30" : "text-muted-foreground hover:text-foreground"}
            >
              <Link href={href} prefetch>
                <Icon className="mr-2 h-4 w-4" />
                {label}
              </Link>
            </Button>
          );
        })}
        <Button
          asChild
          variant="ghost"
          size="icon"
          className="ml-1 text-muted-foreground hover:text-foreground"
          aria-label="Help and feedback"
        >
          <a href="mailto:feedback@example.com?subject=Decidr%20feedback">
            <HelpCircle className="h-4 w-4" />
          </a>
        </Button>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm" className="gap-1.5 min-w-0 max-w-[180px] lg:max-w-[220px] border-border/70 bg-background/80">
              <span className="truncate">{userEmail || "Account"}</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56 rounded-lg border border-border">
            <DropdownMenuItem onClick={() => signOut()} className="cursor-pointer">
              <LogOut className="mr-2 h-4 w-4" />
              Sign out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </nav>

      {/* Mobile nav — hamburger + sheet */}
      <div className="flex md:hidden items-center gap-2">
        <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
          <SheetTrigger asChild>
            <Button variant="outline" size="icon" aria-label="Open menu">
              <Menu className="h-5 w-5" />
            </Button>
          </SheetTrigger>
            <SheetContent side="right" className="w-[280px] sm:w-[320px]">
            <SheetHeader>
                <SheetTitle className="text-left">Workspace</SheetTitle>
            </SheetHeader>
            <div className="mt-6 flex flex-col gap-1">
              {navLinks.map(({ href, icon: Icon, label }) => {
                const active = pathname === href;
                return (
                  <Button
                    key={href}
                    variant={active ? "secondary" : "ghost"}
                    className={`justify-start h-11 ${active ? "bg-primary/10 text-primary border border-primary/30" : ""}`}
                    asChild
                    onClick={() => setSheetOpen(false)}
                  >
                    <Link href={href} prefetch>
                      <Icon className="mr-3 h-5 w-5" />
                      {label}
                    </Link>
                  </Button>
                );
              })}
              <div className="mt-4 pt-4 border-t border-border">
                <p className="px-2 py-1.5 text-xs text-muted-foreground truncate">
                  {userEmail || "Account"}
                </p>
                <Button
                  variant="ghost"
                  className="justify-start h-11 w-full text-muted-foreground"
                  onClick={() => {
                    signOut();
                    setSheetOpen(false);
                  }}
                >
                  <LogOut className="mr-3 h-5 w-5" />
                  Sign out
                </Button>
              </div>
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </>
  );
}
