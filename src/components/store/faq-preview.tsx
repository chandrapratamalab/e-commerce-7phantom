import Link from "next/link";
import { ArrowUpRight, Plus } from "lucide-react";
import { Container } from "@/components/layout/container";

const faqs = [
  {
    question: "What fees will I pay?",
    answer:
      "Direct crypto checkout adds 5%. Wallet top-ups add 3%, and paying from your wallet balance adds no extra fee. The exact breakdown is shown before you confirm any payment.",
  },
  {
    question: "How fast is delivery?",
    answer:
      "Products marked Instant are auto-delivered as soon as the payment is confirmed — usually seconds. Manual products and services are delivered by the team and tracked from your order page.",
  },
  {
    question: "Which cryptocurrencies can I use?",
    answer:
      "Payments are processed by NOWPayments and support USDT, USDC, BTC, ETH, and other major assets. You pick the asset at checkout and pay the exact amount shown.",
  },
  {
    question: "What happens if my invoice expires?",
    answer:
      "Invoices are rate-locked for 20 minutes. If the window passes, any amount actually received is credited to your wallet instead of being lost, and you can start a fresh order.",
  },
];

export function FaqPreview() {
  return (
    <section id="faq" className="border-t border-border py-16 lg:py-24">
      <Container>
        <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          <div>
            <h2 className="font-heading text-3xl font-semibold tracking-[-0.02em] text-foreground sm:text-4xl">
              Questions, answered.
            </h2>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-muted-foreground">
              Fees, delivery, crypto payments, and what happens when a rate
              lock runs out.
            </p>
            <Link
              href="/faq"
              prefetch={false}
              className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-[#c4b5fd] transition hover:text-foreground"
            >
              Read all FAQs
              <ArrowUpRight className="size-3.5" />
            </Link>
          </div>

          <div className="border-t border-border">
            {faqs.map((faq) => (
              <details
                key={faq.question}
                className="group border-b border-border"
              >
                <summary className="flex cursor-pointer list-none items-start justify-between gap-6 py-5 text-left text-base font-medium text-foreground [&::-webkit-details-marker]:hidden">
                  {faq.question}
                  <Plus className="faq-plus mt-0.5 size-4 shrink-0 text-muted-foreground transition-transform duration-200" />
                </summary>
                <p className="max-w-[65ch] pb-5 text-sm leading-relaxed text-muted-foreground">
                  {faq.answer}
                </p>
              </details>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}
