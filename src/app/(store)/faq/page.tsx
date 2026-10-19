import type { Metadata } from "next";
import { Container } from "@/components/layout/container";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  CreditCard,
  Package,
  RotateCcw,
  ShieldCheck,
  Wallet,
} from "lucide-react";

export const metadata: Metadata = {
  title: "Frequently Asked Questions — 7PHANTOM",
  description:
    "Learn about our crypto payment desk, fee calculation rules, wallet vault savings, and instant key delivery.",
};

const FAQ_SECTIONS = [
  {
    icon: Wallet,
    title: "Fees & Wallet Vault",
    description: "Understanding our 0% wallet incentive vs 5% direct fee.",
    items: [
      {
        question: "How does the fee structure save me money?",
        answer:
          "Direct crypto purchases incur a 5% processing fee on every checkout. In contrast, topping up your wallet balance carries only a 3% one-time fee. Once funds are deposited, checking out with your wallet balance is 100% fee-free (0%). If you make regular purchases, you save 2% on every single order.",
      },
      {
        question: "Is there a minimum or maximum wallet top-up limit?",
        answer:
          "Yes. To keep transaction fees sensible, the minimum top-up is $1.00 USD and the maximum per single deposit is $5,000.00 USD.",
      },
      {
        question: "Can I withdraw my wallet balance back to crypto?",
        answer:
          "The 7PHANTOM vault is designed specifically for storefront purchases and overpayment reconciliations. Balances cannot be directly withdrawn to an external address, but can be spent anytime with 0% fee across our entire catalog.",
      },
    ],
  },
  {
    icon: CreditCard,
    title: "Crypto Payments & Rates",
    description: "Supported assets, networks, and exchange rates.",
    items: [
      {
        question: "Which cryptocurrencies and networks are supported?",
        answer:
          "We accept USDT (TRC20, ERC20), USDC, Bitcoin (BTC), and Ethereum (ETH) via our non-custodial NOWPayments integration.",
      },
      {
        question: "How long is my crypto exchange rate locked?",
        answer:
          "Every invoice has a strict 20-minute rate lock. When you create an order, the exact crypto amount required is guaranteed for 20 minutes regardless of market volatility.",
      },
      {
        question: "What happens if I send funds after the invoice expires?",
        answer:
          "If an invoice expires and funds are subsequently detected on-chain, our automated system converts the received amount into USD at the current market rate and credits it directly to your personal wallet vault.",
      },
      {
        question: "What if I accidentally underpay or overpay?",
        answer:
          "If you overpay, the excess amount is immediately refunded as credit to your wallet balance. If you underpay, the invoice remains active until expiry; once expired, the partial payment is credited to your wallet so you can re-order.",
      },
    ],
  },
  {
    icon: Package,
    title: "Key Delivery & Services",
    description: "Instant codes vs manual concierge fulfillment.",
    items: [
      {
        question: "How quickly do I receive my game keys?",
        answer:
          "Products marked with 'Instant Auto Stock' are delivered immediately. As soon as your payment is confirmed (or instantly if paying via wallet), the activation code is unlocked in your account under My Orders.",
      },
      {
        question: "How do manual services like Rank Boosting work?",
        answer:
          "Services requiring operator action (e.g., boosting, custom coaching) enter our operations queue once paid. An assigned operator will reach out via Discord or email within 15–30 minutes to schedule execution.",
      },
    ],
  },
  {
    icon: RotateCcw,
    title: "Refunds & Replacements",
    description: "Our policy regarding digital goods and defective keys.",
    items: [
      {
        question: "Can I return a revealed license key?",
        answer:
          "Because digital game codes cannot be deactivated once exposed, revealed keys cannot be refunded. However, in the rare event of an invalid or duplicate code, our 24/7 operator desk will verify and provide an immediate replacement or wallet refund.",
      },
      {
        question: "What is an AML compliance review hold?",
        answer:
          "High-risk transactions flagged by our blockchain forensics (such as funds originating from mixer clusters) are temporarily placed on hold for human review. If rejected by our compliance team, the funds are refunded directly to your wallet.",
      },
    ],
  },
  {
    icon: ShieldCheck,
    title: "Account & Security",
    description: "Why accounts are required and how data is guarded.",
    items: [
      {
        question: "Why do I need an account to checkout?",
        answer:
          "Requiring an account ensures that your purchased license keys, deposit invoices, and wallet balances are permanently tied to your credentials and cannot be lost if your browser cache is cleared.",
      },
    ],
  },
];

export default function FaqPage() {
  return (
    <main className="py-8 md:py-16">
      <Container className="max-w-4xl">
        <div className="mb-10 text-center sm:text-left">
          <p className="font-mono text-xs uppercase tracking-[0.16em] text-info">
            Knowledge Base
          </p>
          <h1 className="mt-1 font-heading text-3xl font-bold tracking-tight text-foreground md:text-5xl">
            Frequently Asked Questions
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            Everything you need to know about 7PHANTOM&apos;s crypto dealing desk,
            instant digital keys, and wallet fees.
          </p>
        </div>

        <div className="space-y-8">
          {FAQ_SECTIONS.map((section) => {
            const Icon = section.icon;
            return (
              <div
                key={section.title}
                className="rounded-2xl border border-border bg-card p-6"
              >
                <div className="flex items-center gap-2.5 border-b border-border/80 pb-4">
                  <span className="flex size-7 items-center justify-center rounded-lg border border-border bg-secondary text-primary">
                    <Icon className="size-4" />
                  </span>
                  <div>
                    <h2 className="font-heading text-base font-semibold text-foreground">
                      {section.title}
                    </h2>
                    <p className="text-xs text-muted-foreground">
                      {section.description}
                    </p>
                  </div>
                </div>

                <div className="mt-4">
                  <Accordion className="w-full">
                    {section.items.map((item) => (
                      <AccordionItem
                        key={item.question}
                        className="border-border/50 py-1"
                      >
                        <AccordionTrigger className="text-left text-sm font-medium text-foreground hover:no-underline hover:text-primary">
                          {item.question}
                        </AccordionTrigger>
                        <AccordionContent className="text-xs leading-relaxed text-muted-foreground">
                          {item.answer}
                        </AccordionContent>
                      </AccordionItem>
                    ))}
                  </Accordion>
                </div>
              </div>
            );
          })}
        </div>
      </Container>
    </main>
  );
}
