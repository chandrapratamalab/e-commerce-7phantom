import Link from "next/link";
import { ArrowUpRight, Wallet } from "lucide-react";
import { Container } from "@/components/layout/container";
import { buttonVariants } from "@/components/ui/button";
import type { FeeConfig } from "@/lib/data/types";
import {
  calcDirectTotal,
  calcTopupTotal,
  walletCheckoutTotal,
} from "@/lib/fees";
import { formatUsd } from "@/lib/format";
import { cn } from "cn";

interface FeeComparisonProps {
  fees: FeeConfig;
}

export function FeeComparison({ fees }: FeeComparisonProps) {
  const direct = calcDirectTotal(100, fees.feeDirectPercent);
  const topup = calcTopupTotal(100, fees.feeTopupPercent);
  const wallet = walletCheckoutTotal(100);

  const plans = [
    {
      label: "Direct purchase",
      fee: `+${fees.feeDirectPercent}%`,
      price: direct.total,
      note: "Added on top of the subtotal when you pay with crypto.",
      highlight: false,
    },
    {
      label: "Wallet top-up",
      fee: `+${fees.feeTopupPercent}%`,
      price: topup.total,
      note: `Adds ${fees.feeTopupPercent}% and credits ${formatUsd(topup.credited)} to your balance.`,
      highlight: false,
    },
    {
      label: "Wallet checkout",
      fee: "0%",
      price: wallet,
      note: `Fund with a ${formatUsd(topup.total)} top-up. Then no extra fee at checkout.`,
      highlight: true,
    },
  ];

  return (
    <section id="fees" className="border-y border-border py-16 lg:py-24">
      <Container>
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="max-w-xl font-heading text-3xl font-semibold tracking-[-0.02em] text-foreground sm:text-4xl">
              Top up once. Save on every order.
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground">
              Direct checkout carries 5%. A wallet top-up carries 3%, and
              spending the balance carries nothing extra — a $2 difference on
              every $100.
            </p>
          </div>
          <Link
            href="#how-it-works"
            className="inline-flex w-fit items-center gap-1.5 text-sm font-medium text-foreground/75 transition hover:text-foreground"
          >
            How it works
            <ArrowUpRight className="size-3.5" />
          </Link>
        </div>

        <div className="mt-10 overflow-hidden rounded-[14px] border border-border bg-card">
          <div className="flex items-center justify-between border-b border-border px-5 py-3.5 font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
            <span>Fee ladder</span>
            <span>USD / $100 basis</span>
          </div>

          <div className="grid md:grid-cols-3">
            {plans.map((plan) => (
              <div
                key={plan.label}
                className={cn(
                  "flex flex-col justify-between border-b border-border p-5 last:border-b-0 md:border-b-0 md:border-r md:last:border-r-0 md:p-6",
                  plan.highlight && "bg-primary/[0.06]",
                )}
              >
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-sans text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
                      {plan.label}
                    </span>
                    {plan.highlight ? (
                      <span className="border border-primary/50 px-1.5 py-0.5 font-sans text-[11px] uppercase tracking-[0.12em] text-[#c4b5fd]">
                        Best value
                      </span>
                    ) : null}
                  </div>

                  <p
                    className={cn(
                      "mt-6 font-heading text-6xl font-semibold leading-none tracking-[-0.03em] sm:text-7xl",
                      plan.highlight ? "text-primary" : "text-foreground",
                    )}
                  >
                    {plan.fee}
                  </p>
                  <p className="mt-3 font-mono text-lg font-medium tabular-nums text-foreground">
                    {formatUsd(plan.price)}
                  </p>
                </div>

                <p className="mt-8 max-w-[30ch] text-xs leading-relaxed text-muted-foreground">
                  {plan.note}
                </p>
              </div>
            ))}
          </div>

          <div className="flex flex-col gap-4 border-t border-border p-5 sm:flex-row sm:items-center sm:justify-between">
            <p className="max-w-lg text-xs leading-relaxed text-muted-foreground">
              Fees are added on top, shown before payment, and locked when the
              order is created. Later fee changes never touch pending orders.
            </p>
            <Link
              href="/wallet/topup"
              prefetch={false}
              className={buttonVariants({
                size: "lg",
                className: "h-10 w-fit gap-2 rounded-lg px-4 text-sm",
              })}
            >
              <Wallet className="size-4" />
              Top up wallet
            </Link>
          </div>
        </div>
      </Container>
    </section>
  );
}
