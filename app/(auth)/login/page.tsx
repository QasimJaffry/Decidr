"use client";

import { useState, Suspense, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { toast } from "sonner";
import { LogIn } from "lucide-react";

// Hardcoded demo user for screenshots — create this in Supabase (Authentication → Users → Add user)
const DEMO_EMAIL = process.env.NEXT_PUBLIC_DEMO_EMAIL ?? "sarah.chen@acme.co";
const DEMO_PASSWORD = process.env.NEXT_PUBLIC_DEMO_PASSWORD ?? "Welcome2026!";
const BYPASS_AUTH = process.env.NEXT_PUBLIC_BYPASS_AUTH === "true";
const DEMO_ENABLED = true;

function LoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [demoLoading, setDemoLoading] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = searchParams.get("next") ?? "/dashboard";

  useEffect(() => {
    const error = searchParams.get("error");
    const message = searchParams.get("message");
    if (error && message) {
      toast.error(decodeURIComponent(message));
    }
  }, [searchParams]);

  const demoAttempted = useRef(false);
  useEffect(() => {
    if (!searchParams.get("try") || demoAttempted.current) return;
    demoAttempted.current = true;
    if (BYPASS_AUTH) {
      router.replace(next);
      router.refresh();
      return;
    }
    if (!DEMO_ENABLED) return;
    (async () => {
      setDemoLoading(true);
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithPassword({
        email: DEMO_EMAIL,
        password: DEMO_PASSWORD,
      });
      setDemoLoading(false);
      if (error) {
        toast.error(error.message);
        return;
      }
      router.push(next);
      router.refresh();
    })();
  }, [searchParams, next, router]);

  async function handleDemoLogin() {
    if (BYPASS_AUTH) {
      router.push(next);
      router.refresh();
      return;
    }
    if (!DEMO_ENABLED) return;
    setDemoLoading(true);
    const supabase = createClient();
    const { error } = await supabase.auth.signInWithPassword({
      email: DEMO_EMAIL,
      password: DEMO_PASSWORD,
    });
    setDemoLoading(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    router.push(next);
    router.refresh();
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const supabase = createClient();
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    router.push(next);
    router.refresh();
  }

  return (
    <Card className="border-border/60 shadow-xl shadow-black/10">
      <CardHeader className="space-y-4 pb-2">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/15 text-primary">
          <LogIn className="h-6 w-6" />
        </div>
        <div>
          <CardTitle className="font-display text-2xl font-semibold tracking-tight">
            Sign in
          </CardTitle>
          <CardDescription className="mt-1">
            Enter your credentials to access Decidr.
          </CardDescription>
        </div>
      </CardHeader>
      <CardContent className="space-y-5">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="password">Password</Label>
              <Link
                href="/forgot-password"
                className="text-xs font-medium text-primary hover:underline rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                Forgot password?
              </Link>
            </div>
            <Input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          <Button type="submit" className="w-full" size="lg" disabled={loading}>
            {loading ? "Signing in…" : "Sign in"}
          </Button>
        </form>
        {DEMO_ENABLED && (
          <Button
            type="button"
            variant="outline"
            className="w-full"
            size="lg"
            disabled={loading || demoLoading}
            onClick={handleDemoLogin}
          >
            {demoLoading ? "Signing in…" : "Continue without account"}
          </Button>
        )}
        <p className="text-center text-sm text-muted-foreground pt-1">
          Don&apos;t have an account?{" "}
          <Link href="/signup" className="font-medium text-primary hover:underline rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
            Sign up
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={
      <Card className="border-border/60">
        <CardContent className="py-12 text-center text-muted-foreground">
          Loading…
        </CardContent>
      </Card>
    }>
      <LoginForm />
    </Suspense>
  );
}
