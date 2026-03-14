import Link from "next/link";
import { Radar, Mail, MessageSquare } from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Contact — Decidr",
  description: "Contact Decidr for support, feedback, or inquiries.",
};

export default function ContactPage() {
  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border/40 bg-background/95 backdrop-blur sticky top-0 z-10">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2 text-foreground hover:text-primary transition-colors">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Radar className="h-4 w-4" />
            </span>
            <span className="font-display font-semibold tracking-tight">Decidr</span>
          </Link>
          <Link href="/" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
            ← Home
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-12">
        <h1 className="font-display text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Contact us
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Get in touch for support, feedback, or partnership inquiries.
        </p>

        <div className="mt-10 space-y-8">
          <section className="rounded-xl border border-border/60 bg-card p-6">
            <div className="flex items-start gap-4">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Mail className="h-5 w-5" />
              </span>
              <div>
                <h2 className="font-display font-semibold text-foreground">Email</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  For support, privacy requests, or general inquiries.
                </p>
                <a
                  href="mailto:support@decidr.app"
                  className="mt-2 inline-block text-sm font-medium text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 rounded"
                >
                  support@decidr.app
                </a>
              </div>
            </div>
          </section>

          <section className="rounded-xl border border-border/60 bg-card p-6">
            <div className="flex items-start gap-4">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <MessageSquare className="h-5 w-5" />
              </span>
              <div>
                <h2 className="font-display font-semibold text-foreground">Feedback</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Suggestions, feature requests, or bug reports. We read every message.
                </p>
                <a
                  href="mailto:feedback@decidr.app"
                  className="mt-2 inline-block text-sm font-medium text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 rounded"
                >
                  feedback@decidr.app
                </a>
              </div>
            </div>
          </section>
        </div>

        <p className="mt-10 text-sm text-muted-foreground">
          We aim to respond within 1–2 business days. For privacy or data requests, see our{" "}
          <Link href="/privacy" className="text-primary hover:underline">Privacy Policy</Link>.
        </p>

        <p className="mt-12 pt-6 border-t border-border/50 text-center text-xs text-muted-foreground">
          <Link href="/" className="hover:text-foreground transition-colors">Decidr</Link> ·{" "}
          <Link href="/privacy" className="hover:text-foreground transition-colors">Privacy</Link> ·{" "}
          <Link href="/terms" className="hover:text-foreground transition-colors">Terms</Link>
        </p>
      </main>
    </div>
  );
}
