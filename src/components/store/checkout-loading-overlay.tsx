"use client";

import { CheckCircle2, Loader2, ShieldCheck, Sparkles, Wallet } from "lucide-react";
import { formatUsd } from "@/lib/format";

interface CheckoutLoadingOverlayProps {
  open: boolean;
  method: "crypto" | "wallet";
  productName: string;
  totalUsd: number;
}

export function CheckoutLoadingOverlay({
  open,
  method,
  productName,
  totalUsd,
}: CheckoutLoadingOverlayProps) {
  if (!open) return null;

  const isWallet = method === "wallet";

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed inset-0 z-50 flex items-center justify-center bg-background/85 backdrop-blur-md p-4 transition-all"
    >
      <div className="w-full max-w-sm rounded-2xl border border-border bg-card p-6 sm:p-8 text-center shadow-2xl space-y-6">
        {/* Animated Central Spinner Badge */}
        <div className="relative mx-auto flex size-16 items-center justify-center">
          <div className="absolute inset-0 rounded-full border-2 border-primary/20 border-t-primary animate-spin" />
          <div className="flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">
            {isWallet ? (
              <Wallet className="size-6 text-primary animate-pulse" />
            ) : (
              <Sparkles className="size-6 text-info animate-pulse" />
            )}
          </div>
        </div>

        {/* Title & Description */}
        <div className="space-y-1.5">
          <h3 className="font-heading text-lg font-bold tracking-tight text-foreground">
            {isWallet ? "Authorizing Vault Settlement" : "Generating Crypto Invoice"}
          </h3>
          <p className="text-xs text-muted-foreground leading-relaxed">
            {isWallet
              ? `Debiting ${formatUsd(totalUsd)} from vault and allocating keys for ${productName}...`
              : `Locking exchange rate and provisioning deposit address for ${productName}...`}
          </p>
        </div>

        {/* Stepper Progress */}
        <div className="rounded-xl border border-border/80 bg-secondary/40 p-3.5 text-left text-xs space-y-2.5">
          <div className="flex items-center gap-2.5 text-success">
            <CheckCircle2 className="size-4 shrink-0" />
            <span className="font-medium">Order specifications validated</span>
          </div>

          <div className="flex items-center gap-2.5 text-primary">
            <Loader2 className="size-4 shrink-0 animate-spin" />
            <span className="font-medium">
              {isWallet ? "Debiting ledger & reserving stock" : "Locking live exchange rates"}
            </span>
          </div>

          <div className="flex items-center gap-2.5 text-muted-foreground">
            <div className="size-4 rounded-full border border-border flex items-center justify-center text-[11px]">
              3
            </div>
            <span>
              {isWallet ? "Redirecting to your order..." : "Redirecting to payment gateway..."}
            </span>
          </div>
        </div>

        {/* Footer Guarantee */}
        <div className="flex items-center justify-center gap-1.5 text-[11px] text-muted-foreground">
          <ShieldCheck className="size-3.5 text-info" />
          <span>Encrypted cryptographic dealing desk</span>
        </div>
      </div>
    </div>
  );
}
