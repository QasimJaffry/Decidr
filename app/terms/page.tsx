import Link from "next/link";
import { Radar } from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms of Service — Decidr",
  description: "Terms of service for Decidr decision intelligence workspace.",
};

const linkClass =
  "text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 rounded";

export default function TermsPage() {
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
          Terms of Service
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Last updated: 2026
        </p>

        <div className="mt-8 space-y-8 text-sm text-foreground/90">
          <section>
            <h2 className="font-display text-lg font-semibold text-foreground">1. Acceptance</h2>
            <p className="mt-2 leading-relaxed">
              By accessing or using Decidr (&quot;the Service&quot;), you agree to these Terms of Service. If you do not agree, do not use the Service.
            </p>
          </section>

          <section>
            <h2 className="font-display text-lg font-semibold text-foreground">2. Description of the Service</h2>
            <p className="mt-2 leading-relaxed">
              Decidr provides a decision intelligence workspace: tools to structure decisions, score options with AI, and compare and share decision matrices. We may change or discontinue features with reasonable notice where practicable.
            </p>
          </section>

          <section>
            <h2 className="font-display text-lg font-semibold text-foreground">3. Account and use</h2>
            <p className="mt-2 leading-relaxed">
              You must provide accurate information when creating an account and keep your credentials secure. You are responsible for all activity under your account. You may not use the Service for any illegal purpose or in violation of these terms or any applicable law.
            </p>
          </section>

          <section>
            <h2 className="font-display text-lg font-semibold text-foreground">4. Your content</h2>
            <p className="mt-2 leading-relaxed">
              You retain ownership of the content you create (e.g. decisions, options, criteria). By using the Service, you grant us a limited license to store, process, and display that content as needed to operate the Service and to improve our product (e.g. in anonymized or aggregated form). We do not claim ownership of your decision data.
            </p>
          </section>

          <section>
            <h2 className="font-display text-lg font-semibold text-foreground">5. Acceptable use</h2>
            <p className="mt-2 leading-relaxed">
              You agree not to: misuse or overload the Service; attempt to gain unauthorized access to our systems or other accounts; scrape or automate access in a way that violates our policies; or use the Service to harm others or to distribute malicious or illegal content. We may suspend or terminate accounts that violate these terms.
            </p>
          </section>

          <section>
            <h2 className="font-display text-lg font-semibold text-foreground">6. Disclaimers</h2>
            <p className="mt-2 leading-relaxed">
              The Service is provided &quot;as is&quot;. AI-generated scores and recommendations are for assistance only and do not constitute professional advice. We do not guarantee uninterrupted or error-free operation. You use the Service at your own risk.
            </p>
          </section>

          <section>
            <h2 className="font-display text-lg font-semibold text-foreground">7. Limitation of liability</h2>
            <p className="mt-2 leading-relaxed">
              To the maximum extent permitted by law, we (and our affiliates, directors, and employees) shall not be liable for any indirect, incidental, special, consequential, or punitive damages, or for loss of data or profits, arising from your use of the Service. Our total liability shall not exceed the amount you paid us in the twelve months preceding the claim, or one hundred dollars, whichever is greater.
            </p>
          </section>

          <section>
            <h2 className="font-display text-lg font-semibold text-foreground">8. Changes to terms</h2>
            <p className="mt-2 leading-relaxed">
              We may update these terms from time to time. We will post the updated terms on this page and update the &quot;Last updated&quot; date. Continued use of the Service after changes constitutes acceptance. Material changes may be communicated by email or in-app notice where appropriate.
            </p>
          </section>

          <section>
            <h2 className="font-display text-lg font-semibold text-foreground">9. Governing law and contact</h2>
            <p className="mt-2 leading-relaxed">
              These terms are governed by the laws of the jurisdiction in which we operate, without regard to conflict-of-law principles. For questions about these terms, please <Link href="/contact" className={linkClass}>contact us</Link>.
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
