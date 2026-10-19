"use client";

import { AlertTriangle, Lock, Wallet, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { ProductWithCategory } from "@/lib/data/types";
import { formatUsd } from "@/lib/format";
import { cn } from "cn";

interface WalletConfirmDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  product: ProductWithCategory;
  quantity: number;
  subtotal: number;
  discount: number;
  couponCode?: string;
  totalUsd: number;
  currentBalanceUsd: number;
  isProcessing: boolean;
  onConfirm: () => void;
}

export function WalletConfirmDialog({
  open,
  onOpenChange,
  product,
  quantity,
  subtotal,
  discount,
  couponCode,
  totalUsd,
  currentBalanceUsd,
  isProcessing,
  onConfirm,
}: WalletConfirmDialogProps) {
  if (!open) return null;

  const balanceAfter = Math.max(0, Math.round((currentBalanceUsd - totalUsd) * 100) / 100);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="wallet-confirm-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/75 backdrop-blur-sm transition-opacity"
        onClick={() => !isProcessing && onOpenChange(false)}
        aria-hidden="true"
      />

      {/* Modal Surface */}
      <div className="relative z-10 w-full max-w-lg rounded-2xl border border-border bg-card p-6 shadow-2xl transition-all">
        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex size-11 items-center justify-center rounded-xl border border-primary/30 bg-primary/10 text-primary">
              <Wallet className="size-5" />
            </div>
            <div>
              <h3
                id="wallet-confirm-title"
                className="font-heading text-lg font-bold tracking-tight text-foreground"
              >
                Confirm Wallet Checkout
              </h3>
              <p className="text-xs text-muted-foreground">
                Authorize immediate payment from your 7PHANTOM personal vault.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            disabled={isProcessing}
            aria-label="Close dialog"
            className="rounded-lg p-1.5 text-muted-foreground transition hover:bg-secondary hover:text-foreground disabled:opacity-50"
          >
            <X className="size-4" />
          </button>
        </div>

        {/* Warning Callout: Irreversible Digital Delivery */}
        <div className="mt-5 rounded-xl border border-warning/40 bg-warning/10 p-3.5 text-xs text-warning">
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="size-4 shrink-0 text-warning mt-0.5" />
            <div className="leading-relaxed">
              <p className="font-semibold text-warning">
                Instant Fulfillment & Final Sale Notice
              </p>
              <p className="mt-0.5 text-warning/90">
                Digital license keys and game codes are retrieved and decrypted immediately upon order completion. Once revealed, credentials cannot be returned or refunded.
              </p>
            </div>
          </div>
        </div>

        {/* Order Breakdown */}
        <div className="mt-4 rounded-xl border border-border/80 bg-secondary/40 p-4 text-xs space-y-3">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              <p className="font-heading text-sm font-semibold text-foreground truncate">
                {product.name}
              </p>
              <p className="mt-0.5 text-muted-foreground">
                Category: {product.category?.name ?? "Digital Gaming Item"} · Qty: {quantity}
              </p>
            </div>
            <span
              className={cn(
                "rounded-md border px-2 py-0.5 font-sans text-[11px] font-medium uppercase tracking-[0.06em]",
                product.deliveryMethod === "auto"
                  ? "border-success/30 bg-success/10 text-success"
                  : "border-warning/30 bg-warning/10 text-warning",
              )}
            >
              {product.deliveryMethod === "auto" ? "Instant Key" : "Manual Queue"}
            </span>
          </div>

          <dl className="space-y-1.5 border-t border-border/60 pt-2.5">
            <div className="flex items-center justify-between text-muted-foreground">
              <span>Subtotal ({quantity} × {formatUsd(product.priceUsd)})</span>
              <span className="font-mono tabular-nums text-foreground">
                {formatUsd(subtotal)}
              </span>
            </div>

            {discount > 0 ? (
              <div className="flex items-center justify-between text-success">
                <span>Coupon discount ({couponCode})</span>
                <span className="font-mono tabular-nums">
                  −{formatUsd(discount)}
                </span>
              </div>
            ) : null}

            <div className="flex items-center justify-between text-info">
              <span>Processing Fee (Wallet Incentive)</span>
              <span className="font-mono tabular-nums font-medium">
                0% (FREE)
              </span>
            </div>

            <div className="border-t border-border/70 pt-2 flex items-center justify-between font-semibold">
              <span className="text-foreground">Total Deducted</span>
              <span className="font-mono text-base font-bold tabular-nums text-foreground">
                {formatUsd(totalUsd)}
              </span>
            </div>
          </dl>
        </div>

        {/* Vault Balance Reconciliation Preview */}
        <div className="mt-4 rounded-xl border border-border/80 bg-background/80 p-3.5 text-xs">
          <p className="font-sans text-[11px] font-semibold uppercase tracking-[0.1em] text-muted-foreground">
            Vault Balance Preview
          </p>
          <div className="mt-2.5 grid grid-cols-3 gap-2 text-center divide-x divide-border/60">
            <div>
              <p className="text-[11px] text-muted-foreground">Current Balance</p>
              <p className="mt-1 font-mono font-medium tabular-nums text-foreground">
                {formatUsd(currentBalanceUsd)}
              </p>
            </div>
            <div>
              <p className="text-[11px] text-danger">Amount Debited</p>
              <p className="mt-1 font-mono font-semibold tabular-nums text-danger">
                −{formatUsd(totalUsd)}
              </p>
            </div>
            <div>
              <p className="text-[11px] text-info">Remaining Balance</p>
              <p className="mt-1 font-mono font-bold tabular-nums text-info">
                {formatUsd(balanceAfter)}
              </p>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="mt-6 flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2.5">
          <Button
            type="button"
            variant="outline"
            disabled={isProcessing}
            onClick={() => onOpenChange(false)}
            className="h-10 text-xs font-medium"
          >
            Cancel
          </Button>

          <Button
            type="button"
            disabled={isProcessing}
            onClick={onConfirm}
            className="h-10 gap-2 bg-primary px-5 text-xs font-semibold text-primary-foreground hover:bg-primary/90"
          >
            <Lock className="size-3.5" />
            <span>Confirm & Authorize {formatUsd(totalUsd)}</span>
          </Button>
        </div>
      </div>
    </div>
  );
}
