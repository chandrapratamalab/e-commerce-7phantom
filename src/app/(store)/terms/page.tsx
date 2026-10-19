import type { Metadata } from "next";
import { Container } from "@/components/layout/container";

export const metadata: Metadata = {
  title: "Terms of Service — 7PHANTOM",
  description: "Terms governing use of the 7PHANTOM gaming dealing desk and digital goods marketplace.",
};

export default function TermsPage() {
  return (
    <main className="py-8 md:py-16">
      <Container className="max-w-3xl">
        <div className="mb-8 border-b border-border pb-6">
          <p className="font-mono text-xs uppercase tracking-[0.16em] text-info">
            Legal & Compliance
          </p>
          <h1 className="mt-1 font-heading text-3xl font-bold tracking-tight text-foreground md:text-4xl">
            Terms of Service
          </h1>
          <p className="mt-1 font-mono text-xs text-muted-foreground">
            Effective Date: October 18, 2026
          </p>
        </div>

        <article className="space-y-6 text-xs leading-relaxed text-muted-foreground">
          <section className="space-y-2">
            <h2 className="font-heading text-base font-semibold text-foreground">
              1. Acceptance of Terms
            </h2>
            <p>
              By accessing or using 7PHANTOM (&quot;the Service&quot;), you agree to be bound
              by these Terms of Service. If you do not agree to all terms, you must
              not access the platform or purchase any goods or services.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-heading text-base font-semibold text-foreground">
              2. Digital Goods & Nature of Sale
            </h2>
            <p>
              7PHANTOM provides digital activation keys, in-game tokens, and
              account boosting services. All sales are for intangible digital
              products delivered electronically. Due to the immutable nature of
              digital serial codes, once a code has been unmasked or revealed to
              the buyer, the purchase is non-refundable except in cases of
              verified defective inventory.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-heading text-base font-semibold text-foreground">
              3. Crypto Payments & Settlement
            </h2>
            <p>
              All listed prices are denominated in United States Dollars (USD).
              When checking out directly with cryptocurrency or topping up your
              wallet vault, payments are settled via third-party non-custodial
              payment gateways. You are strictly responsible for broadcasting the
              exact required cryptocurrency amount to the designated wallet
              address within the 20-minute invoice rate lock.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-heading text-base font-semibold text-foreground">
              4. Fee Structure & Wallet Balance
            </h2>
            <p>
              Direct cryptocurrency transactions incur a 5% processing surcharge.
              Wallet vault deposits incur a 3% one-time processing surcharge.
              Purchases completed using existing wallet balances incur 0% additional
              fees. Wallet balances represent in-store store credit and are
              non-withdrawable to external blockchain accounts.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-heading text-base font-semibold text-foreground">
              5. Compliance & AML Screening
            </h2>
            <p>
              7PHANTOM utilizes automated risk scoring and blockchain transaction
              monitoring to prevent fraud, illicit financing, and sanctioned
              wallet interactions. We reserve the absolute right to freeze or
              reject any transaction failing compliance checks, returning the
              underlying funds to the user&apos;s wallet balance.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-heading text-base font-semibold text-foreground">
              6. Limitation of Liability
            </h2>
            <p>
              To the maximum extent permitted by applicable law, 7PHANTOM and its
              operators shall not be liable for any indirect, incidental, punitive,
              or consequential damages resulting from platform usage, server
              downtime, third-party game studio policy updates, or blockchain
              network delays.
            </p>
          </section>
        </article>
      </Container>
    </main>
  );
}
