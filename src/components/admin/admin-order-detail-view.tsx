"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Check,
  CheckCircle2,
  KeyRound,
  Loader2,
  Send,
  ShieldAlert,
  Wallet,
  XCircle,
} from "lucide-react";
import {
  adminCreditWalletAction,
  adminFulfillOrderAction,
  adminReviewHoldAction,
} from "@/actions/admin";
import { OrderStatusBadge } from "@/components/orders/order-status-badge";
import { OrderTimeline } from "@/components/orders/order-timeline";
import { OrderChatCard } from "@/components/orders/order-chat-card";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { formatUsd } from "@/lib/format";
import type { Order } from "@/lib/data/types";
import { cn } from "cn";

interface AdminOrderDetailViewProps {
  order: Order;
}

export function AdminOrderDetailView({
  order: initialOrder,
}: AdminOrderDetailViewProps) {
  const router = useRouter();
  const [order, setOrder] = useState<Order>(initialOrder);

  // Manual fulfillment state
  const [fulfillmentNote, setFulfillmentNote] = useState(
    order.fulfillmentNote ?? "",
  );
  const [isFulfilling, setIsFulfilling] = useState(false);
  const [fulfillSuccess, setFulfillSuccess] = useState(false);

  // AML review state
  const [isReviewing, setIsReviewing] = useState(false);

  // Credit wallet dialog state
  const [isCreditDialogOpen, setIsCreditDialogOpen] = useState(false);
  const [creditAmount, setCreditAmount] = useState("10.00");
  const [creditReason, setCreditReason] = useState(
    `Manual adjustment for ${order.orderNumber}`,
  );
  const [isCrediting, setIsCrediting] = useState(false);
  const [creditSuccess, setCreditSuccess] = useState(false);

  const payment = order.payment;
  const isHold = order.status === "on_hold";
  const isFulfillingQueue = order.status === "fulfilling";

  async function handleFulfill() {
    if (!fulfillmentNote.trim() || isFulfilling) return;
    setIsFulfilling(true);
    try {
      const res = await adminFulfillOrderAction(order.id, fulfillmentNote.trim());
      if (res.ok) {
        setOrder(res.order);
        setFulfillSuccess(true);
        router.refresh();
      }
    } finally {
      setIsFulfilling(false);
    }
  }

  async function handleAmlReview(
    action: "approve" | "reject",
    creditWallet = false,
  ) {
    if (isReviewing) return;
    setIsReviewing(true);
    try {
      const res = await adminReviewHoldAction(order.id, action, creditWallet);
      if (res.ok) {
        setOrder(res.order);
        router.refresh();
      }
    } finally {
      setIsReviewing(false);
    }
  }

  async function handleCreditWallet(e: React.FormEvent) {
    e.preventDefault();
    const amount = parseFloat(creditAmount);
    if (isNaN(amount) || amount <= 0 || isCrediting) return;

    setIsCrediting(true);
    try {
      const res = await adminCreditWalletAction(
        order.userId,
        order.id,
        amount,
        creditReason,
      );
      if (res.ok) {
        setCreditSuccess(true);
        setTimeout(() => {
          setIsCreditDialogOpen(false);
          setCreditSuccess(false);
        }, 1500);
      }
    } finally {
      setIsCrediting(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs uppercase tracking-[0.14em] text-muted-foreground">
              Order Details
            </span>
            <span>•</span>
            <span className="font-mono text-xs font-semibold text-foreground">
              {order.orderNumber}
            </span>
          </div>
          <h1 className="mt-1 font-heading text-2xl font-bold tracking-tight text-foreground">
            {order.purpose === "wallet_topup"
              ? "Wallet Top-up Order"
              : order.product?.name ?? "Digital Gaming Item"}
          </h1>
          <p className="mt-0.5 font-mono text-xs text-muted-foreground">
            Buyer: {order.userId} · Placed:{" "}
            {new Date(order.createdAt).toLocaleString()}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <OrderStatusBadge status={order.status} className="text-sm px-3 py-1" />
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setIsCreditDialogOpen(true)}
            className="h-9 gap-1.5 rounded-xl border-border text-xs"
          >
            <Wallet className="size-3.5 text-info" />
            Credit Wallet
          </Button>
        </div>
      </div>

      {/* Progress Timeline */}
      <OrderTimeline order={order} />

      <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        {/* Left Column: Fulfillment & AML Actions */}
        <div className="space-y-6">
          {/* AML Compliance Review Panel (If On Hold or has AML flags) */}
          {payment?.amlResult || isHold ? (
            <div
              className={cn(
                "rounded-2xl border p-6",
                isHold
                  ? "border-danger/40 bg-danger/5"
                  : "border-border bg-card",
              )}
            >
              <div className="flex items-center justify-between border-b border-border/60 pb-3">
                <div className="flex items-center gap-2">
                  <ShieldAlert
                    className={cn(
                      "size-5",
                      isHold ? "text-danger" : "text-muted-foreground",
                    )}
                  />
                  <h3 className="font-heading text-base font-semibold text-foreground">
                    AML Risk Forensics & Hold Review
                  </h3>
                </div>
                <span
                  className={cn(
                    "font-mono text-xs font-bold uppercase rounded-md px-2 py-0.5",
                    payment?.amlResult?.riskLevel === "high"
                      ? "bg-danger text-danger-foreground"
                      : "bg-success text-success-foreground",
                  )}
                >
                  Score: {payment?.amlResult?.riskScore ?? 82} / 100 (
                  {payment?.amlResult?.riskLevel?.toUpperCase() ?? "HIGH"})
                </span>
              </div>

              <div className="mt-4 space-y-3 text-xs">
                <div>
                  <span className="text-muted-foreground">Detection Flags:</span>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {(
                      payment?.amlResult?.flags ?? [
                        "sanctioned_mixer_proximity",
                        "rapid_multi_hop",
                      ]
                    ).map((flag) => (
                      <span
                        key={flag}
                        className="rounded-md border border-danger/30 bg-danger/10 px-2 py-0.5 font-mono text-[11px] text-danger"
                      >
                        {flag}
                      </span>
                    ))}
                  </div>
                </div>

                {isHold ? (
                  <div className="mt-5 rounded-xl border border-danger/30 bg-danger/10 p-4">
                    <p className="font-semibold text-danger">
                      Compliance Officer Action Required:
                    </p>
                    <p className="mt-1 text-muted-foreground leading-relaxed text-xs">
                      This order is suspended under AML screening. To prevent illicit money laundering of dirty crypto (mixers/stolen funds), select <strong>Quarantine & Freeze</strong> to cancel the order without crediting store balance. Only use <strong>Refund to Wallet</strong> if the origin has been vetted as benign.
                    </p>

                    <div className="mt-4 flex flex-wrap gap-2.5">
                      <Button
                        type="button"
                        size="sm"
                        disabled={isReviewing}
                        onClick={() => handleAmlReview("approve")}
                        className="h-9 gap-1.5 rounded-xl bg-success text-xs font-semibold text-background hover:bg-success/90"
                      >
                        <Check className="size-3.5" />
                        Approve Payment
                      </Button>
                      <Button
                        type="button"
                        variant="destructive"
                        size="sm"
                        disabled={isReviewing}
                        onClick={() => handleAmlReview("reject", false)}
                        className="h-9 gap-1.5 rounded-xl text-xs font-semibold bg-danger text-danger-foreground hover:bg-danger/90"
                        title="Freeze tainted funds without crediting wallet balance"
                      >
                        <ShieldAlert className="size-3.5" />
                        Quarantine & Freeze (No Credit)
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={isReviewing}
                        onClick={() => handleAmlReview("reject", true)}
                        className="h-9 gap-1.5 rounded-xl border-border text-xs font-medium text-foreground hover:bg-secondary"
                        title="Cancel order and refund to customer wallet balance"
                      >
                        <XCircle className="size-3.5" />
                        Refund to Wallet
                      </Button>
                    </div>
                  </div>
                ) : null}
              </div>
            </div>
          ) : null}

          {/* Manual Fulfillment Panel (for goods/services in fulfilling queue) */}
          {order.deliveryMethod === "manual" || isFulfillingQueue ? (
            <div className="rounded-2xl border border-border bg-card p-6">
              <div className="flex items-center gap-2 border-b border-border/80 pb-3">
                <Send className="size-4 text-primary" />
                <h3 className="font-heading text-base font-semibold text-foreground">
                  Manual Delivery Dispatch
                </h3>
              </div>
              <p className="mt-2 text-xs text-muted-foreground">
                For custom rank boosts, trade link deliveries, or accounts. Provide the
                delivery confirmation notes below.
              </p>

              <div className="mt-4 space-y-3">
                <Textarea
                  rows={4}
                  value={fulfillmentNote}
                  onChange={(e) => setFulfillmentNote(e.target.value)}
                  placeholder="Enter fulfillment details, credentials, or proof link (e.g. Account boosted to Platinum 1. Password reset link emailed.)..."
                  className="rounded-xl border-border bg-secondary/50 text-xs focus-visible:border-primary"
                />

                <div className="flex items-center justify-between">
                  <span className="text-[11px] text-muted-foreground">
                    Visible immediately to buyer on their order page.
                  </span>
                  <Button
                    type="button"
                    size="sm"
                    disabled={!fulfillmentNote.trim() || isFulfilling}
                    onClick={handleFulfill}
                    className="h-9 gap-1.5 rounded-xl text-xs font-semibold shadow-sm"
                  >
                    {isFulfilling ? (
                      <>
                        <Loader2 className="size-3.5 animate-spin" />
                        Delivering...
                      </>
                    ) : fulfillSuccess ? (
                      <>
                        <Check className="size-3.5 text-success" />
                        Delivered!
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="size-3.5" />
                        Mark as Delivered
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </div>
          ) : null}

          {/* Assigned Codes (Auto Stock) */}
          {order.codes && order.codes.length > 0 ? (
            <div className="rounded-2xl border border-border bg-card p-6">
              <h3 className="flex items-center gap-2 font-heading text-base font-semibold text-foreground">
                <KeyRound className="size-4 text-primary" />
                Allocated Auto Stock Keys ({order.codes.length})
              </h3>
              <div className="mt-3 divide-y divide-border/40 font-mono text-xs">
                {order.codes.map((c, i) => (
                  <div
                    key={c.id}
                    className="flex items-center justify-between py-2.5"
                  >
                    <span className="text-muted-foreground">Key #{i + 1}</span>
                    <span className="font-bold text-foreground">
                      {c.revealed ?? c.masked}
                    </span>
                    <span className="font-sans text-[11px] text-success">
                      Allocated
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ) : null}

          {/* Customer Support & Dispatch Chat */}
          <OrderChatCard order={order} role="admin" />
        </div>

        {/* Right Column: Buyer, Math & Settlement Details */}
        <div className="space-y-6">
          {/* Order Financials */}
          <div className="rounded-2xl border border-border bg-card p-6">
            <h3 className="font-heading text-base font-semibold text-foreground border-b border-border/80 pb-3">
              Financial Breakdown
            </h3>

            <dl className="mt-4 space-y-2 text-xs">
              <div className="flex justify-between text-muted-foreground">
                <span>Unit Price</span>
                <span className="font-mono tabular-nums text-foreground">
                  {formatUsd(order.unitPriceUsd)} × {order.quantity}
                </span>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <span>Subtotal</span>
                <span className="font-mono tabular-nums text-foreground">
                  {formatUsd(order.subtotal)}
                </span>
              </div>
              {order.discountAmount > 0 ? (
                <div className="flex justify-between text-success">
                  <span>Coupon ({order.couponCode})</span>
                  <span className="font-mono tabular-nums">
                    −{formatUsd(order.discountAmount)}
                  </span>
                </div>
              ) : null}
              <div className="flex justify-between text-muted-foreground">
                <span>Fee ({order.feePercent}%)</span>
                <span className="font-mono tabular-nums text-foreground">
                  +{formatUsd(order.feeAmount)}
                </span>
              </div>
              <div className="border-t border-border pt-2 flex justify-between text-sm font-bold text-foreground">
                <span>Total Settled</span>
                <span className="font-mono tabular-nums text-primary">
                  {formatUsd(order.totalUsd)}
                </span>
              </div>
            </dl>
          </div>

          {/* Payment Invoice Info */}
          <div className="rounded-2xl border border-border bg-card p-6">
            <h3 className="font-heading text-base font-semibold text-foreground border-b border-border/80 pb-3">
              Rail & Settlement
            </h3>

            <div className="mt-4 space-y-2.5 text-xs">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Method:</span>
                <span className="font-medium text-foreground">
                  {order.paymentMethod === "wallet_balance"
                    ? "7PHANTOM Vault (0% fee)"
                    : "Direct Crypto"}
                </span>
              </div>
              {payment ? (
                <>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Invoice ID:</span>
                    <span className="font-mono text-foreground">
                      {payment.invoiceId}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Asset:</span>
                    <span className="font-mono font-medium text-info">
                      {payment.payCurrency} ({payment.payNetwork})
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Expected:</span>
                    <span className="font-mono tabular-nums text-foreground">
                      {payment.expectedAmount} {payment.payCurrency}
                    </span>
                  </div>
                  {payment.actuallyAmount ? (
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Received:</span>
                      <span className="font-mono tabular-nums text-success">
                        {payment.actuallyAmount} {payment.payCurrency}
                      </span>
                    </div>
                  ) : null}
                  {payment.txid ? (
                    <div className="space-y-1">
                      <span className="text-muted-foreground">Tx Hash:</span>
                      <p className="truncate font-mono text-[11px] text-primary">
                        {payment.txid}
                      </p>
                    </div>
                  ) : null}
                </>
              ) : null}
            </div>
          </div>
        </div>
      </div>

      {/* Credit Wallet Dialog */}
      <Dialog open={isCreditDialogOpen} onOpenChange={setIsCreditDialogOpen}>
        <DialogContent className="sm:max-w-md bg-card border-border">
          <form onSubmit={handleCreditWallet}>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2 font-heading text-base font-bold text-foreground">
                <Wallet className="size-4 text-info" />
                Credit Customer Wallet Vault
              </DialogTitle>
              <DialogDescription className="text-xs text-muted-foreground">
                Perform an operator balance adjustment for user{" "}
                <strong className="text-foreground">{order.userId}</strong>.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-3 py-3">
              <div>
                <label className="text-xs font-medium text-foreground">
                  Credit Amount (USD)
                </label>
                <div className="relative mt-1">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 font-mono text-xs text-muted-foreground">
                    $
                  </span>
                  <Input
                    type="number"
                    step="0.01"
                    min="0.01"
                    value={creditAmount}
                    onChange={(e) => setCreditAmount(e.target.value)}
                    className="h-9 pl-7 font-mono text-sm focus-visible:border-primary"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-medium text-foreground">
                  Audit Reason
                </label>
                <Input
                  value={creditReason}
                  onChange={(e) => setCreditReason(e.target.value)}
                  placeholder="e.g. Compensation for operator delay"
                  className="h-9 text-xs focus-visible:border-primary"
                  required
                />
              </div>

              {creditSuccess ? (
                <div className="flex items-center gap-2 rounded-lg border border-success/40 bg-success/10 p-2.5 text-xs text-success">
                  <Check className="size-3.5" />
                  <span>Wallet credited successfully!</span>
                </div>
              ) : null}
            </div>

            <DialogFooter className="gap-2 sm:gap-0">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setIsCreditDialogOpen(false)}
                className="text-xs"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                size="sm"
                disabled={isCrediting || creditSuccess}
                className="text-xs font-semibold"
              >
                {isCrediting ? "Crediting..." : "Confirm Credit"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
