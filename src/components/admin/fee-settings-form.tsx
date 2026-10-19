"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  Calculator,
  Check,
  Clock,
  DollarSign,
  Loader2,
  RotateCcw,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { adminUpdateSettingsAction } from "@/actions/admin";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatUsd } from "@/lib/format";
import type { FeeConfig } from "@/lib/data/types";

interface FeeSettingsFormProps {
  initialConfig: FeeConfig;
}

export function FeeSettingsForm({ initialConfig }: FeeSettingsFormProps) {
  const router = useRouter();

  const [config, setConfig] = useState<FeeConfig>(initialConfig);
  const [isSaving, setIsSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isDirty =
    config.feeTopupPercent !== initialConfig.feeTopupPercent ||
    config.feeDirectPercent !== initialConfig.feeDirectPercent ||
    config.invoiceExpiryMinutes !== initialConfig.invoiceExpiryMinutes ||
    config.topupMinUsd !== initialConfig.topupMinUsd ||
    config.topupMaxUsd !== initialConfig.topupMaxUsd ||
    config.amlHoldEnabled !== initialConfig.amlHoldEnabled;

  // Live calculation for $100 drop
  const exampleSubtotal = 100;
  const directTotal =
    exampleSubtotal + exampleSubtotal * (config.feeDirectPercent / 100);
  const topupTotal =
    exampleSubtotal + exampleSubtotal * (config.feeTopupPercent / 100);
  const walletTotal = exampleSubtotal;
  const savings = directTotal - topupTotal;

  function handleReset() {
    setConfig(initialConfig);
    setError(null);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (isSaving || !isDirty) return;

    if (config.feeTopupPercent < 0 || config.feeTopupPercent > 25) {
      setError("Top-up fee must be between 0% and 25%.");
      return;
    }
    if (config.feeDirectPercent < 0 || config.feeDirectPercent > 25) {
      setError("Direct fee must be between 0% and 25%.");
      return;
    }
    if (
      config.invoiceExpiryMinutes < 5 ||
      config.invoiceExpiryMinutes > 120
    ) {
      setError("Invoice expiry must be between 5 and 120 minutes.");
      return;
    }
    if (config.topupMinUsd >= config.topupMaxUsd) {
      setError("Top-up minimum must be strictly less than maximum.");
      return;
    }

    setIsSaving(true);
    setError(null);

    try {
      const res = await adminUpdateSettingsAction(config);
      if (!res.ok) {
        setError(res.error);
        return;
      }
      setSuccess(true);
      router.refresh();
      setTimeout(() => setSuccess(false), 2500);
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      <div className="grid gap-8 lg:grid-cols-[1.5fr_1fr]">
        {/* Left Column: Sliders & Numbers */}
        <div className="space-y-6">
          {/* Fee Model Section */}
          <div className="rounded-2xl border border-border bg-card p-6">
            <h3 className="flex items-center gap-2 font-heading text-base font-semibold text-foreground">
              <DollarSign className="size-4 text-primary" />
              Platform Fee Rates
            </h3>
            <p className="text-xs text-muted-foreground">
              Adjust the core fee spread that drives customer wallet adoption.
            </p>

            <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label className="text-xs font-semibold text-foreground">
                  Wallet Top-Up Fee (%)
                </label>
                <p className="text-[11px] text-muted-foreground">
                  Added once when funding personal vault.
                </p>
                <div className="relative mt-2">
                  <Input
                    type="number"
                    step="0.1"
                    min="0"
                    max="25"
                    value={config.feeTopupPercent}
                    onChange={(e) =>
                      setConfig((prev) => ({
                        ...prev,
                        feeTopupPercent: parseFloat(e.target.value) || 0,
                      }))
                    }
                    className="h-10 pr-8 font-mono text-sm font-bold tabular-nums focus-visible:border-primary"
                    required
                  />
                  <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 font-mono text-xs text-muted-foreground">
                    %
                  </span>
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-foreground">
                  Direct Crypto Checkout Fee (%)
                </label>
                <p className="text-[11px] text-muted-foreground">
                  Added to single ad-hoc crypto purchases.
                </p>
                <div className="relative mt-2">
                  <Input
                    type="number"
                    step="0.1"
                    min="0"
                    max="25"
                    value={config.feeDirectPercent}
                    onChange={(e) =>
                      setConfig((prev) => ({
                        ...prev,
                        feeDirectPercent: parseFloat(e.target.value) || 0,
                      }))
                    }
                    className="h-10 pr-8 font-mono text-sm font-bold tabular-nums focus-visible:border-primary"
                    required
                  />
                  <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 font-mono text-xs text-muted-foreground">
                    %
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Invoicing & Limits */}
          <div className="rounded-2xl border border-border bg-card p-6">
            <h3 className="flex items-center gap-2 font-heading text-base font-semibold text-foreground">
              <Clock className="size-4 text-info" />
              Invoicing & Gateway Expiry
            </h3>
            <p className="text-xs text-muted-foreground">
              Configure crypto rate lock durations and deposit thresholds.
            </p>

            <div className="mt-5 space-y-4">
              <div>
                <label className="text-xs font-semibold text-foreground">
                  Rate Lock Duration (Minutes)
                </label>
                <p className="text-[11px] text-muted-foreground">
                  How long NOWPayments locks the exchange rate before expiration.
                </p>
                <Input
                  type="number"
                  min="5"
                  max="120"
                  value={config.invoiceExpiryMinutes}
                  onChange={(e) =>
                    setConfig((prev) => ({
                      ...prev,
                      invoiceExpiryMinutes: parseInt(e.target.value, 10) || 20,
                    }))
                  }
                  className="mt-2 h-10 max-w-xs font-mono text-sm focus-visible:border-primary"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4 border-t border-border/60 pt-4">
                <div>
                  <label className="text-xs font-semibold text-foreground">
                    Min Top-Up (USD)
                  </label>
                  <Input
                    type="number"
                    min="1"
                    value={config.topupMinUsd}
                    onChange={(e) =>
                      setConfig((prev) => ({
                        ...prev,
                        topupMinUsd: parseFloat(e.target.value) || 1,
                      }))
                    }
                    className="mt-1 h-10 font-mono text-sm focus-visible:border-primary"
                    required
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-foreground">
                    Max Top-Up (USD)
                  </label>
                  <Input
                    type="number"
                    min="100"
                    value={config.topupMaxUsd}
                    onChange={(e) =>
                      setConfig((prev) => ({
                        ...prev,
                        topupMaxUsd: parseFloat(e.target.value) || 5000,
                      }))
                    }
                    className="mt-1 h-10 font-mono text-sm focus-visible:border-primary"
                    required
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Compliance */}
          <div className="rounded-2xl border border-border bg-card p-6">
            <h3 className="flex items-center gap-2 font-heading text-base font-semibold text-foreground">
              <ShieldCheck className="size-4 text-primary" />
              Automated AML Forensics
            </h3>
            <div className="mt-4 flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-foreground">
                  Enable High-Risk Transaction Holds
                </p>
                <p className="text-[11px] text-muted-foreground">
                  Suspends delivery and flags mixer/sanction cluster transfers for operator sign-off.
                </p>
              </div>
              <input
                type="checkbox"
                checked={config.amlHoldEnabled}
                onChange={(e) =>
                  setConfig((prev) => ({
                    ...prev,
                    amlHoldEnabled: e.target.checked,
                  }))
                }
                className="size-5 accent-primary cursor-pointer"
              />
            </div>
          </div>
        </div>

        {/* Right Column: Live Math Receipt Preview */}
        <div className="space-y-6">
          <div className="rounded-2xl border border-border bg-card p-6">
            <div className="flex items-center gap-2 text-primary font-heading text-sm font-semibold">
              <Calculator className="size-4" />
              Live Pricing Simulation ($100 Purchase)
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              Instant feedback on how buyers see the fee comparison with your current settings:
            </p>

            <div className="mt-4 space-y-2.5 rounded-xl border border-border bg-secondary/50 p-4 font-mono text-xs">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Base product subtotal:</span>
                <span className="text-foreground">$100.00</span>
              </div>
              <div className="flex justify-between border-t border-border/50 pt-2">
                <span className="text-muted-foreground">
                  Direct (+{config.feeDirectPercent}%):
                </span>
                <span className="font-bold text-foreground">
                  {formatUsd(directTotal)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">
                  Top-up (+{config.feeTopupPercent}%):
                </span>
                <span className="font-bold text-info">
                  {formatUsd(topupTotal)}
                </span>
              </div>
              <div className="flex justify-between bg-primary/10 rounded-lg p-2 font-sans">
                <span className="font-semibold text-primary">
                  Wallet checkout (0%):
                </span>
                <span className="font-mono font-bold text-primary">
                  {formatUsd(walletTotal)}
                </span>
              </div>
            </div>

            <div className="mt-4 flex items-center gap-2 rounded-xl border border-primary/30 bg-primary/5 p-3 text-xs text-primary">
              <Sparkles className="size-4 shrink-0" />
              <span>
                Buyer incentive: <strong>Save {formatUsd(savings)}</strong> (
                {(config.feeDirectPercent - config.feeTopupPercent).toFixed(1)}%)
                by choosing the wallet deposit path.
              </span>
            </div>
          </div>
        </div>
      </div>

      {error ? (
        <div className="flex items-center gap-2 rounded-xl border border-danger/40 bg-danger/10 p-3.5 text-xs text-danger">
          <AlertCircle className="size-4 shrink-0" />
          <span>{error}</span>
        </div>
      ) : null}

      {/* Sticky Save Bar */}
      {isDirty ? (
        <div className="sticky bottom-4 z-30 flex items-center justify-between rounded-2xl border border-primary/40 bg-card/95 p-4 shadow-2xl backdrop-blur-md">
          <div className="flex items-center gap-2 text-xs text-primary font-semibold">
            <span className="size-2 rounded-full bg-primary animate-ping" />
            Unsaved fee rule changes
          </div>

          <div className="flex items-center gap-2.5">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleReset}
              className="h-9 gap-1.5 rounded-xl text-xs"
            >
              <RotateCcw className="size-3.5" />
              Reset
            </Button>
            <Button
              type="submit"
              size="sm"
              disabled={isSaving}
              className="h-9 gap-2 rounded-xl text-xs font-semibold shadow-md shadow-primary/20"
            >
              {isSaving ? (
                <>
                  <Loader2 className="size-3.5 animate-spin" />
                  Saving...
                </>
              ) : success ? (
                <>
                  <Check className="size-3.5 text-success" />
                  Saved!
                </>
              ) : (
                "Save Changes"
              )}
            </Button>
          </div>
        </div>
      ) : null}
    </form>
  );
}
