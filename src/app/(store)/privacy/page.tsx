import type { Metadata } from "next";
import { Container } from "@/components/layout/container";

export const metadata: Metadata = {
  title: "Privacy Policy — 7PHANTOM",
  description: "Privacy and data protection policy for 7PHANTOM gaming dealing desk.",
};

export default function PrivacyPage() {
  return (
    <main className="py-8 md:py-16">
      <Container className="max-w-3xl">
        <div className="mb-8 border-b border-border pb-6">
          <p className="font-mono text-xs uppercase tracking-[0.16em] text-info">
            Data & Privacy
          </p>
          <h1 className="mt-1 font-heading text-3xl font-bold tracking-tight text-foreground md:text-4xl">
            Privacy Policy
          </h1>
          <p className="mt-1 font-mono text-xs text-muted-foreground">
            Effective Date: October 18, 2026
          </p>
        </div>

        <article className="space-y-6 text-xs leading-relaxed text-muted-foreground">
          <section className="space-y-2">
            <h2 className="font-heading text-base font-semibold text-foreground">
              1. Information We Collect
            </h2>
            <p>
              We collect minimal information necessary to deliver digital goods and
              maintain transaction integrity:
            </p>
            <ul className="list-disc pl-5 space-y-1">
              <li>Your email address for order notifications and authentication.</li>
              <li>Your optional Discord identifier if you choose to connect your gaming profile.</li>
              <li>Order history, wallet transactions, and delivered code logs.</li>
              <li>Cryptocurrency transaction IDs and receiving wallet addresses.</li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="font-heading text-base font-semibold text-foreground">
              2. How Information Is Used
            </h2>
            <p>
              Your data is used solely to generate payment invoices, fulfill
              purchases, conduct anti-money laundering (AML) verification, and
              provide customer support. We do not sell or monetize personal data
              to advertisers or third-party marketing firms.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-heading text-base font-semibold text-foreground">
              3. Data Security & Storage
            </h2>
            <p>
              All communication with 7PHANTOM is encrypted using TLS 1.3.
              Sensitive unmasked game license keys are stored encrypted at rest
              and are only revealed upon authorized client-side request.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-heading text-base font-semibold text-foreground">
              4. Cookies & Client Preferences
            </h2>
            <p>
              We use minimal browser storage to preserve your demo session and UI
              preferences. We do not employ third-party tracking pixels or ad
              networks.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-heading text-base font-semibold text-foreground">
              5. Contact Us
            </h2>
            <p>
              For privacy inquiries or data removal requests, contact our operator
              desk at support@7phantom.gg or via our verified Discord community.
            </p>
          </section>
        </article>
      </Container>
    </main>
  );
}
