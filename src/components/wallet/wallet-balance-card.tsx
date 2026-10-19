import Link from "next/link";
import { ArrowUpRight, CheckCircle2, ShieldCheck, Wallet } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { formatUsd } from "@/lib/format";

interface WalletBalanceCardProps {
  balanceUsd: number;
  topupFeePercent: number;
  directFeePercent: number;
}

export function WalletBalanceCard({
  balanceUsd,
  topupFeePercent,
  directFeePercent,
}: WalletBalanceCardProps) {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-border bg-card p-6 md:p-8">
      {/* Background ambient gradient glow */}
      <div
        aria-hidden
        className="pointer-events-none absolute -right-20 -top-20 size-80 rounded-full bg-primary/10 blur-3xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-20 -left-20 size-80 rounded-full bg-info/10 blur-3xl"
      />

      <div className="relative z-10 grid gap-6 lg:grid-cols-[1.4fr_1fr] lg:items-center">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex size-7 items-center justify-center rounded-lg border border-border bg-secondary text-info">
              <Wallet className="size-4" />
            </span>
            <span className="font-sans text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
              Personal Vault
            </span>
            <span className="rounded-md border border-info/30 bg-info/10 px-2 py-0.5 font-mono text-[11px] text-info">
              USD Balance
            </span>
          </div>

          <div className="mt-4 flex flex-wrap items-baseline gap-3">
            <h1 className="font-mono text-4xl font-semibold tracking-tight text-foreground sm:text-5xl tabular-nums">
              {formatUsd(balanceUsd)}
            </h1>
            <span className="text-xs text-muted-foreground">
              Ready for 0% fee checkout
            </span>
          </div>

          <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted-foreground">
            Top up your vault once with crypto (+{topupFeePercent}%), then checkout
            any digital game keys or in-game items instantly with zero extra fees
            (0%).
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Link
              href="/wallet/topup"
              className={buttonVariants({
                size: "lg",
                className: "h-11 gap-2 rounded-xl px-5 text-sm font-semibold shadow-lg shadow-primary/20",
              })}
            >
              Top up wallet
              <ArrowUpRight className="size-4" />
            </Link>
            <Link
              href="/products"
              className={buttonVariants({
                variant: "outline",
                size: "lg",
                className: "h-11 rounded-xl px-4 text-sm text-muted-foreground hover:text-foreground",
              })}
            >
              Browse catalog
            </Link>
          </div>
        </div>

        {/* Fee ladder comparison box */}
        <div className="rounded-xl border border-border bg-secondary/60 p-4 sm:p-5">
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
            The Fee Advantage
          </p>
          <div className="mt-3 space-y-2">
            <div className="flex items-center justify-between rounded-lg border border-border/40 bg-background/50 px-3 py-2 text-xs">
              <span className="text-muted-foreground">Direct crypto purchase</span>
              <span className="font-mono font-medium text-foreground">
                +{directFeePercent}%
              </span>
            </div>
            <div className="flex items-center justify-between rounded-lg border border-border/40 bg-background/50 px-3 py-2 text-xs">
              <span className="text-muted-foreground">Wallet top-up</span>
              <span className="font-mono font-medium text-info">
                +{topupFeePercent}%
              </span>
            </div>
            <div className="flex items-center justify-between rounded-lg border border-primary/40 bg-primary/10 px-3 py-2 text-xs">
              <span className="flex items-center gap-1.5 font-medium text-foreground">
                <CheckCircle2 className="size-3.5 text-primary" />
                Wallet checkout
              </span>
              <span className="font-mono font-bold text-primary">0% fee</span>
            </div>
          </div>
          <div className="mt-3 flex items-center gap-1.5 text-[11px] text-[#c4b5fd]">
            <ShieldCheck className="size-3.5 shrink-0" />
            <span>Save {directFeePercent - topupFeePercent}% on every purchase with wallet balance.</span>
          </div>
        </div>
      </div>
    </div>
  );
}
