import { cn } from "cn";
import type { FeeConfig } from "@/lib/data/types";
import {
  calcDirectTotal,
  calcTopupTotal,
  walletCheckoutTotal,
} from "@/lib/fees";
import { formatUsd } from "@/lib/format";

interface FeeLedgerProps {
  fees: FeeConfig;
}

export function FeeLedger({ fees }: FeeLedgerProps) {
  const direct = calcDirectTotal(100, fees.feeDirectPercent);
  const topup = calcTopupTotal(100, fees.feeTopupPercent);
  const wallet = walletCheckoutTotal(100);
  const savings = direct.total - topup.total;

  const rows = [
    {
      label: "Direct purchase",
      detail: "Crypto checkout",
      fee: `+${fees.feeDirectPercent.toFixed(2)}%`,
      price: direct.total,
      highlight: false,
    },
    {
      label: "Wallet top-up",
      detail: `Credits ${formatUsd(topup.credited)}`,
      fee: `+${fees.feeTopupPercent.toFixed(2)}%`,
      price: topup.total,
      highlight: false,
    },
    {
      label: "Wallet checkout",
      detail: "Balance debit",
      fee: "0.00%",
      price: wallet,
      highlight: true,
    },
  ];

  return (
    <div className="relative w-full max-w-[440px] lg:ml-auto">
      <div className="absolute -top-3 right-4 z-10 border border-info/40 bg-background px-2 py-1 font-mono text-[11px] uppercase tracking-[0.12em] text-info">
        Rate lock {fees.invoiceExpiryMinutes} min
      </div>

      <div className="relative overflow-hidden rounded-[14px] border border-border bg-card">
        <div className="flex items-center justify-between gap-4 border-b border-border px-5 py-3.5">
          <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
            Fee ledger
          </span>
          <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-foreground/70">
            USD / 100.00
          </span>
        </div>

        <div className="divide-y divide-border">
          {rows.map((row, index) => (
            <div
              key={row.label}
              className={cn(
                "ledger-row flex items-center gap-3 px-5 py-4",
                row.highlight && "bg-primary text-primary-foreground",
              )}
              style={{ animationDelay: `${120 + index * 90}ms` }}
            >
              <div className="min-w-0">
                <p className="text-sm font-medium">{row.label}</p>
                <p
                  className={cn(
                    "mt-0.5 font-mono text-[11px] uppercase tracking-[0.1em]",
                    row.highlight
                      ? "text-primary-foreground"
                      : "text-muted-foreground",
                  )}
                >
                  {row.detail}
                </p>
              </div>

              <span
                aria-hidden
                className={cn(
                  "h-px min-w-6 flex-1 border-b border-dotted",
                  row.highlight
                    ? "border-primary-foreground/40"
                    : "border-border",
                )}
              />

              <div className="shrink-0 text-right">
                <p className="font-mono text-sm font-medium tabular-nums">
                  {formatUsd(row.price)}
                </p>
                <p
                  className={cn(
                    "mt-0.5 font-mono text-[11px] uppercase tracking-[0.1em]",
                    row.highlight
                      ? "text-primary-foreground"
                      : "text-muted-foreground",
                  )}
                >
                  Fee {row.fee}
                </p>
              </div>
            </div>
          ))}
        </div>

        <div className="flex items-end justify-between gap-4 border-t border-border px-5 py-4">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
              You save vs direct
            </p>
            <p className="mt-1 font-heading text-3xl font-semibold leading-none tracking-[-0.02em] text-foreground">
              {formatUsd(savings)}
            </p>
          </div>

          <span className="stamp-in inline-flex rotate-[-4deg] items-center border border-primary/50 px-2.5 py-1 font-mono text-[11px] uppercase tracking-[0.14em] text-[#c4b5fd]">
            Save 2%
          </span>
        </div>
      </div>

      <p className="mt-3 text-right font-mono text-[11px] uppercase tracking-[0.1em] text-muted-foreground">
        Based on a $100 order · fees lock at order creation
      </p>
    </div>
  );
}
