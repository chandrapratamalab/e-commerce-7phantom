"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Loader2,
  ShieldCheck,
  Sparkles,
  Wallet,
} from "lucide-react";
import { createTopupOrderAction } from "@/actions/orders";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SUPPORTED_CRYPTO_CURRENCIES } from "@/lib/constants";
import { calcTopupTotal } from "@/lib/fees";
import { formatUsd } from "@/lib/format";
import type { FeeConfig } from "@/lib/data/types";
import { cn } from "cn";

const PRESET_AMOUNTS = [10, 25, 50, 100, 250];

interface TopupAmountPickerProps {
  fees: FeeConfig;
  currentBalanceUsd: number;
}

export function TopupAmountPicker({
  fees,
  currentBalanceUsd,
}: TopupAmountPickerProps) {
  const router = useRouter();
  const [selectedPreset, setSelectedPreset] = useState<number | null>(50);
  const [customAmount, setCustomAmount] = useState<string>("50");
  const [selectedCoinId, setSelectedCoinId] = useState<string>("usdt-trc20");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const amountNumber = parseFloat(customAmount) || 0;
  const quote = calcTopupTotal(amountNumber, fees.feeTopupPercent);
  const isValid =
    amountNumber >= fees.topupMinUsd && amountNumber <= fees.topupMaxUsd;

  const currentCoin =
    SUPPORTED_CRYPTO_CURRENCIES.find((c) => c.id === selectedCoinId) ??
    SUPPORTED_CRYPTO_CURRENCIES[0];
  const estimatedCrypto = Number(
    (quote.total / currentCoin.rateUsd).toFixed(currentCoin.decimals),
  );

  function handleSelectPreset(val: number) {
    setSelectedPreset(val);
    setCustomAmount(val.toString());
    setError(null);
  }

  function handleCustomChange(e: React.ChangeEvent<HTMLInputElement>) {
    const val = e.target.value;
    setCustomAmount(val);
    const parsed = parseFloat(val);
    if (!isNaN(parsed) && PRESET_AMOUNTS.includes(parsed)) {
      setSelectedPreset(parsed);
    } else {
      setSelectedPreset(null);
    }

    if (val && parsed < fees.topupMinUsd) {
      setError(`Minimum top-up is ${formatUsd(fees.topupMinUsd)}.`);
    } else if (val && parsed > fees.topupMaxUsd) {
      setError(`Maximum top-up is ${formatUsd(fees.topupMaxUsd)}.`);
    } else {
      setError(null);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!isValid || isSubmitting) return;

    setIsSubmitting(true);
    setError(null);

    try {
      const res = await createTopupOrderAction(amountNumber, selectedCoinId);
      if (!res.ok) {
        setError(res.error);
        setIsSubmitting(false);
        return;
      }

      router.push(`/pay/${res.order.id}`);
    } catch {
      setError("Failed to create top-up invoice. Please try again.");
      setIsSubmitting(false);
    }
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1.3fr_1fr]">
      {/* Left Column: Form */}
      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-border bg-card p-6 md:p-8"
      >
        <div>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="flex size-6 items-center justify-center rounded-md border border-border bg-secondary text-info">
                <Wallet className="size-3.5" />
              </span>
              <span className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                Add Funds
              </span>
            </div>
            <span className="font-mono text-xs text-muted-foreground">
              Balance:{" "}
              <span className="font-semibold text-foreground">
                {formatUsd(currentBalanceUsd)}
              </span>
            </span>
          </div>
          <h2 className="mt-2 font-heading text-2xl font-bold tracking-tight text-foreground">
            Select top-up amount
          </h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Choose a preset tier or enter a custom USD amount. A transparent{" "}
            {fees.feeTopupPercent}% processing fee is added to your crypto invoice.
          </p>
        </div>

        {/* Presets */}
        <div className="mt-6">
          <label className="text-xs font-medium uppercase tracking-[0.08em] text-muted-foreground">
            Quick Select
          </label>
          <div className="mt-2 grid grid-cols-3 gap-2.5 sm:grid-cols-5">
            {PRESET_AMOUNTS.map((val) => {
              const active = selectedPreset === val;
              return (
                <button
                  key={val}
                  type="button"
                  onClick={() => handleSelectPreset(val)}
                  className={cn(
                    "flex flex-col items-center justify-center rounded-xl border p-3 font-mono text-sm font-semibold transition",
                    active
                      ? "border-primary bg-primary/10 text-primary shadow-sm"
                      : "border-border bg-secondary/50 text-foreground hover:border-border/90 hover:bg-secondary",
                  )}
                >
                  <span className="tabular-nums">${val}</span>
                  <span className="text-[10px] font-sans font-normal text-muted-foreground">
                    +{fees.feeTopupPercent}% fee
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Custom Input */}
        <div className="mt-6">
          <label
            htmlFor="custom-amount"
            className="text-xs font-medium uppercase tracking-[0.08em] text-muted-foreground"
          >
            Custom Amount (USD)
          </label>
          <div className="relative mt-2">
            <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 font-mono text-base font-semibold text-muted-foreground">
              $
            </span>
            <Input
              id="custom-amount"
              type="number"
              step="0.01"
              min={fees.topupMinUsd}
              max={fees.topupMaxUsd}
              value={customAmount}
              onChange={handleCustomChange}
              placeholder="50.00"
              className="h-12 rounded-xl border-border bg-secondary/50 pl-8 font-mono text-lg font-semibold tabular-nums text-foreground focus-visible:border-primary"
            />
          </div>
          <div className="mt-1.5 flex items-center justify-between text-[11px] text-muted-foreground">
            <span>Minimum: {formatUsd(fees.topupMinUsd)}</span>
            <span>Maximum: {formatUsd(fees.topupMaxUsd)}</span>
          </div>
        </div>

        {/* Settlement Cryptocurrency Selection */}
        <div className="mt-6">
          <div className="flex items-center justify-between">
            <label className="text-xs font-medium uppercase tracking-[0.08em] text-muted-foreground">
              Settlement Currency & Network
            </label>
            <span className="font-mono text-[10px] text-info">
              NOWPayments Non-Custodial
            </span>
          </div>
          <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {SUPPORTED_CRYPTO_CURRENCIES.map((coin) => {
              const active = selectedCoinId === coin.id;
              const converted = Number(
                (quote.total / coin.rateUsd).toFixed(coin.decimals),
              );
              return (
                <button
                  key={coin.id}
                  type="button"
                  onClick={() => setSelectedCoinId(coin.id)}
                  className={cn(
                    "flex flex-col items-start rounded-xl border p-2.5 text-left transition",
                    active
                      ? "border-primary bg-primary/10 text-primary shadow-sm"
                      : "border-border bg-secondary/40 text-foreground hover:border-border/90 hover:bg-secondary",
                  )}
                >
                  <div className="flex w-full items-center justify-between">
                    <span className="font-heading text-xs font-bold">
                      {coin.asset}
                    </span>
                    <span className="rounded bg-secondary px-1 py-0.2 font-mono text-[9px] text-muted-foreground">
                      {coin.network}
                    </span>
                  </div>
                  <span className="mt-1 font-mono text-[11px] font-semibold tabular-nums text-foreground">
                    {converted} {coin.asset}
                  </span>
                  <span className="text-[10px] text-muted-foreground truncate w-full">
                    {coin.networkName}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {error ? (
          <div className="mt-4 flex items-center gap-2 rounded-lg border border-danger/40 bg-danger/10 px-3.5 py-2.5 text-xs text-danger">
            <AlertCircle className="size-4 shrink-0" />
            <span>{error}</span>
          </div>
        ) : null}

        {/* Live Math Receipt */}
        <div className="mt-6 rounded-xl border border-border bg-secondary/40 p-4">
          <div className="space-y-2 text-xs">
            <div className="flex items-center justify-between text-muted-foreground">
              <span>Amount to credit into wallet</span>
              <span className="font-mono font-medium tabular-nums text-foreground">
                {formatUsd(quote.credited)}
              </span>
            </div>
            <div className="flex items-center justify-between text-muted-foreground">
              <span>Network fee (+{fees.feeTopupPercent}%)</span>
              <span className="font-mono tabular-nums text-info">
                +{formatUsd(quote.feeAmount)}
              </span>
            </div>
            <div className="flex items-center justify-between text-muted-foreground">
              <span>Settlement Network</span>
              <span className="font-mono text-foreground">
                {currentCoin.networkName} ({currentCoin.network})
              </span>
            </div>
            <div className="border-t border-border/80 pt-2 flex items-center justify-between text-sm font-semibold">
              <div>
                <span className="text-foreground">Total to pay</span>
                <span className="block text-[10px] font-normal text-muted-foreground">
                  (Rate: 1 {currentCoin.asset} ≈ {formatUsd(currentCoin.rateUsd)})
                </span>
              </div>
              <div className="text-right">
                <span className="font-mono text-base font-bold tabular-nums text-foreground">
                  {estimatedCrypto} {currentCoin.asset}
                </span>
                <span className="block text-[11px] font-normal text-muted-foreground">
                  ≈ {formatUsd(quote.total)} USD
                </span>
              </div>
            </div>
          </div>
        </div>

        <Button
          type="submit"
          disabled={!isValid || isSubmitting}
          className="mt-6 h-12 w-full gap-2 rounded-xl text-sm font-semibold shadow-lg shadow-primary/20"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="size-4 animate-spin" />
              Generating Crypto Invoice...
            </>
          ) : (
            <>
              Continue to Crypto Payment ({estimatedCrypto} {currentCoin.asset})
              <ArrowRight className="size-4" />
            </>
          )}
        </Button>

        <p className="mt-2.5 text-center text-[11px] text-muted-foreground">
          You will receive a unique {currentCoin.asset} ({currentCoin.networkName}) address with a
          20-minute exchange rate lock.
        </p>
      </form>

      {/* Right Column: Explainer & What You Get */}
      <div className="space-y-5">
        <div className="rounded-2xl border border-border bg-card p-6">
          <h3 className="flex items-center gap-2 font-heading text-base font-semibold text-foreground">
            <Sparkles className="size-4 text-primary" />
            Why top up your wallet?
          </h3>
          <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
            Direct crypto purchases incur a 5% handling fee on every checkout. By
            topping up your wallet once at 3%, you unlock permanent 0% fee checkouts
            on all products and keys.
          </p>

          <div className="mt-4 space-y-2.5 text-xs">
            <div className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-success" />
              <span className="text-foreground/90">
                <strong>Instant Key Delivery:</strong> Auto stock is released
                atomically in under 1 second without waiting for on-chain block
                confirmations.
              </span>
            </div>
            <div className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-success" />
              <span className="text-foreground/90">
                <strong>No Micro-Gas Waste:</strong> Stop paying network miner
                fees on every small $9.99 key purchase.
              </span>
            </div>
            <div className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-success" />
              <span className="text-foreground/90">
                <strong>Automatic Overpayment Credit:</strong> Any residual or
                overpaid crypto amounts on orders are always credited safely to
                your wallet.
              </span>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-card p-6">
          <h3 className="flex items-center gap-2 font-heading text-base font-semibold text-foreground">
            <ShieldCheck className="size-4 text-info" />
            Payment Guarantees
          </h3>
          <ul className="mt-3 space-y-2 text-xs text-muted-foreground">
            <li>• Non-custodial NOWPayments gateway integration</li>
            <li>• Fully compliant AML risk screening before fulfillment</li>
            <li>• If an invoice expires underpaid, the exact funds received are credited to your wallet</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
