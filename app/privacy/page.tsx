import Link from "next/link";
import { Radar } from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy — Decidr",
  description: "Privacy policy for Decidr decision intelligence workspace.",
};

const linkClass =
  "text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 rounded";

export default function PrivacyPage() {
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
          Privacy Policy
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Last updated: 2026
        </p>

        <div className="mt-8 space-y-8 text-sm text-foreground/90">
          <section>
            <h2 className="font-display text-lg font-semibold text-foreground">1. Overview</h2>
            <p className="mt-2 leading-relaxed">
              Decidr (&quot;we&quot;, &quot;our&quot;, or &quot;the service&quot;) is a decision intelligence workspace. This policy describes how we collect, use, and protect your information when you use our website and application.
            </p>
          </section>

          <section>
            <h2 className="font-display text-lg font-semibold text-foreground">2. Information we collect</h2>
            <ul className="mt-2 list-disc space-y-1 pl-5 leading-relaxed">
              <li><strong>Account data:</strong> email address, password (hashed), and profile information you provide when signing up.</li>
              <li><strong>Usage data:</strong> decisions you create, options, criteria, and results stored in your workspace to provide the service.</li>
              <li><strong>Technical data:</strong> IP address, browser type, and general usage patterns (e.g. for security and improving the product).</li>
            </ul>
          </section>

          <section>
            <h2 className="font-display text-lg font-semibold text-foreground">3. How we use your information</h2>
            <p className="mt-2 leading-relaxed">
              We use your information to operate the service (e.g. storing your decisions, authenticating you), to communicate with you (e.g. password reset, important updates), and to improve our product and security. We do not sell your personal data to third parties.
            </p>
          </section>

          <section>
            <h2 className="font-display text-lg font-semibold text-foreground">4. Data storage and security</h2>
            <p className="mt-2 leading-relaxed">
              Your data is stored using Supabase (hosted infrastructure). We use industry-standard practices to protect your data. You can delete your account and associated data; contact us to request deletion.
            </p>
          </section>

          <section>
            <h2 className="font-display text-lg font-semibold text-foreground">5. Third-party services</h2>
            <p className="mt-2 leading-relaxed">
              We use Supabase for authentication and database, and OpenRouter for AI-powered features. Their respective privacy policies apply to data processed by those services. We may use analytics or error-tracking tools that collect anonymized usage data.
            </p>
          </section>

          <section>
            <h2 className="font-display text-lg font-semibold text-foreground">6. Your rights</h2>
            <p className="mt-2 leading-relaxed">
              Depending on your location, you may have the right to access, correct, or delete your personal data, or to object to or restrict certain processing. To exercise these rights, please <Link href="/contact" className={linkClass}>contact us</Link>.
            </p>
          </section>

          <section>
            <h2 className="font-display text-lg font-semibold text-foreground">7. Changes</h2>
            <p className="mt-2 leading-relaxed">
              We may update this policy from time to time. We will post the updated policy on this page and update the &quot;Last updated&quot; date. Continued use of the service after changes constitutes acceptance.
            </p>
          </section>

          <section>
            <h2 className="font-display text-lg font-semibold text-foreground">8. Contact</h2>
            <p className="mt-2 leading-relaxed">
              For privacy-related questions or requests, please <Link href="/contact" className={linkClass}>contact us</Link>.
            </p>
          </section>
        </div>

        <p className="mt-12 pt-6 border-t border-border/50 text-center text-xs text-muted-foreground">
          <Link href="/" className="hover:text-foreground transition-colors">Decidr</Link> · Decision intelligence workspace
        </p>
      </main>
    </div>
  );
}
