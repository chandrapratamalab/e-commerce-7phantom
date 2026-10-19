import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  FileText,
  HelpCircle,
  Package,
  Wallet,
} from "lucide-react";
import { Container } from "@/components/layout/container";
import { OrderStatusBadge } from "@/components/orders/order-status-badge";
import { OrderTimeline } from "@/components/orders/order-timeline";
import { RevealCodeCard } from "@/components/orders/reveal-code-card";
import { OrderChatCard } from "@/components/orders/order-chat-card";
import { Skeleton } from "@/components/ui/skeleton";
import { getOrder } from "@/lib/data";
import { formatUsd } from "@/lib/format";

interface OrderDetailPageProps {
  params: Promise<{
    id: string;
  }>;
}

export const metadata: Metadata = {
  title: "Order Details — 7PHANTOM",
  robots: {
    index: false,
    follow: false,
  },
};

async function OrderDetailContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const order = await getOrder(id);
  if (!order) {
    notFound();
  }

  const isTopup = order.purpose === "wallet_topup";
  const isWallet = order.paymentMethod === "wallet_balance";
  const payment = order.payment;
  const isOnHold = order.status === "on_hold";
  const isPending = order.status === "pending_payment";

  return (
    <div className="space-y-6">
      {/* Top Header Card */}
      <div className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-6 md:flex-row md:items-center md:justify-between">
        <div>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <span>Order</span>
            <span className="font-mono font-bold text-foreground">
              {order.orderNumber}
            </span>
            <span>•</span>
            <span className="font-mono">
              {new Date(order.createdAt).toLocaleString("en-US", {
                month: "short",
                day: "numeric",
                year: "numeric",
                hour: "2-digit",
                minute: "2-digit",
              })}
            </span>
          </div>
          <h2 className="mt-1 font-heading text-2xl font-bold tracking-tight text-foreground">
            {isTopup
              ? "Wallet Balance Top-up"
              : order.product?.name ?? "Digital Gaming Item"}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <OrderStatusBadge status={order.status} className="text-sm px-3 py-1" />
          {isPending ? (
            <Link
              href={`/pay/${order.id}`}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-primary px-4 text-xs font-semibold text-primary-foreground hover:bg-primary/90"
            >
              Resume Payment
              <ArrowRight className="size-3.5" />
            </Link>
          ) : null}
        </div>
      </div>

      {/* Progress Timeline */}
      <OrderTimeline order={order} />

      {/* Main Grid */}
      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        {/* Left Column: Items, Codes & Notes */}
        <div className="space-y-6">
          {/* Item details & fee math */}
          <div className="rounded-2xl border border-border bg-card p-6">
            <h3 className="font-heading text-base font-semibold text-foreground">
              Item Summary
            </h3>

            <div className="mt-4 flex items-center gap-3 rounded-xl border border-border/60 bg-secondary/30 p-3.5">
              <div className="flex size-12 items-center justify-center rounded-lg border border-border bg-secondary text-primary">
                {isTopup ? (
                  <Wallet className="size-6 text-info" />
                ) : (
                  <Package className="size-6 text-primary" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate font-heading text-sm font-semibold text-foreground">
                  {isTopup
                    ? `Wallet Top-up ($${order.subtotal.toFixed(2)})`
                    : order.product?.name}
                </p>
                <p className="text-xs text-muted-foreground">
                  Delivery:{" "}
                  <span className="capitalize font-mono text-foreground">
                    {order.deliveryMethod === "auto"
                      ? "Instant Auto Stock"
                      : "Manual Deal Desk Delivery"}
                  </span>
                </p>
              </div>
              <div className="text-right">
                <p className="font-mono text-sm font-bold tabular-nums text-foreground">
                  {formatUsd(order.unitPriceUsd)}
                </p>
                <p className="text-xs text-muted-foreground">
                  Qty: {order.quantity}
                </p>
              </div>
            </div>

            {/* Receipt Fee Breakdown */}
            <dl className="mt-5 space-y-2.5 border-t border-border/80 pt-4 text-xs">
              <div className="flex items-center justify-between text-muted-foreground">
                <span>Item Subtotal</span>
                <span className="font-mono tabular-nums text-foreground">
                  {formatUsd(order.subtotal)}
                </span>
              </div>
              {order.discountAmount > 0 ? (
                <div className="flex items-center justify-between text-success">
                  <span>Coupon Discount ({order.couponCode})</span>
                  <span className="font-mono tabular-nums">
                    −{formatUsd(order.discountAmount)}
                  </span>
                </div>
              ) : null}
              <div className="flex items-center justify-between text-muted-foreground">
                <span>
                  {isWallet
                    ? "Wallet Checkout Fee (0%)"
                    : isTopup
                      ? `Top-up Fee (${order.feePercent}%)`
                      : `Direct Crypto Fee (${order.feePercent}%)`}
                </span>
                <span className="font-mono tabular-nums text-foreground">
                  {isWallet ? "0.00 USD" : `+${formatUsd(order.feeAmount)}`}
                </span>
              </div>
              <div className="border-t border-border pt-2.5 flex items-center justify-between text-sm font-semibold">
                <span className="text-foreground">Total Charged</span>
                <span className="font-mono text-base font-bold tabular-nums text-foreground">
                  {formatUsd(order.totalUsd)}
                </span>
              </div>
            </dl>
          </div>

          {/* Delivered License Codes */}
          {order.codes && order.codes.length > 0 ? (
            <RevealCodeCard
              orderId={order.id}
              codes={order.codes}
              isOnHold={isOnHold}
            />
          ) : null}

          {/* Manual Fulfillment Note (if applicable) */}
          {order.fulfillmentNote ? (
            <div className="rounded-2xl border border-border bg-card p-6">
              <div className="flex items-center gap-2">
                <FileText className="size-4 text-info" />
                <h3 className="font-heading text-sm font-semibold text-foreground">
                  Operator Delivery Note
                </h3>
              </div>
              <p className="mt-2.5 rounded-xl border border-border/60 bg-secondary/40 p-4 font-mono text-xs leading-relaxed text-foreground">
                {order.fulfillmentNote}
              </p>
              {order.fulfilledAt ? (
                <p className="mt-2 text-[11px] text-muted-foreground">
                  Fulfilled at:{" "}
                  {new Date(order.fulfilledAt).toLocaleString("en-US")}
                </p>
              ) : null}
            </div>
          ) : null}

          {/* Direct Order Messaging & Dispatch Chat */}
          <OrderChatCard order={order} role="customer" />
        </div>

        {/* Right Column: Settlement & Payment Details */}
        <div className="space-y-6">
          <div className="rounded-2xl border border-border bg-card p-6">
            <h3 className="font-heading text-base font-semibold text-foreground">
              Payment & Settlement
            </h3>

            <div className="mt-4 space-y-3 text-xs">
              <div className="flex items-center justify-between border-b border-border/60 pb-2">
                <span className="text-muted-foreground">Payment Method</span>
                <span className="font-medium text-foreground">
                  {isWallet ? "7PHANTOM Vault (Wallet)" : "Direct Crypto"}
                </span>
              </div>

              {isWallet ? (
                <div className="rounded-xl border border-primary/30 bg-primary/5 p-3 text-xs">
                  <p className="font-semibold text-primary">
                    Paid with Vault Balance
                  </p>
                  <p className="mt-1 text-muted-foreground">
                    Zero transaction fee applied. Deducted instantly from your USD
                    balance.
                  </p>
                </div>
              ) : payment ? (
                <>
                  <div className="flex items-center justify-between border-b border-border/60 pb-2">
                    <span className="text-muted-foreground">Invoice ID</span>
                    <span className="font-mono text-foreground">
                      {payment.invoiceId}
                    </span>
                  </div>
                  <div className="flex items-center justify-between border-b border-border/60 pb-2">
                    <span className="text-muted-foreground">Asset & Rail</span>
                    <span className="font-mono font-medium text-info">
                      {payment.payCurrency} ({payment.payNetwork})
                    </span>
                  </div>
                  <div className="flex items-center justify-between border-b border-border/60 pb-2">
                    <span className="text-muted-foreground">Expected Crypto</span>
                    <span className="font-mono tabular-nums text-foreground">
                      {payment.expectedAmount} {payment.payCurrency}
                    </span>
                  </div>
                  {payment.actuallyAmount ? (
                    <div className="flex items-center justify-between border-b border-border/60 pb-2">
                      <span className="text-muted-foreground">Actually Paid</span>
                      <span className="font-mono tabular-nums text-success">
                        {payment.actuallyAmount} {payment.payCurrency}
                      </span>
                    </div>
                  ) : null}
                  {payment.txid ? (
                    <div className="space-y-1 border-b border-border/60 pb-2">
                      <span className="text-muted-foreground">Tx Hash</span>
                      <p className="truncate font-mono text-[11px] text-primary">
                        {payment.txid}
                      </p>
                    </div>
                  ) : null}
                  {payment.paidAt ? (
                    <div className="flex items-center justify-between border-b border-border/60 pb-2">
                      <span className="text-muted-foreground">Confirmed At</span>
                      <span className="font-mono text-muted-foreground">
                        {new Date(payment.paidAt).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>
                  ) : null}
                </>
              ) : null}
            </div>
          </div>

          {/* Support / Help */}
          <div className="rounded-2xl border border-border bg-card p-6">
            <h3 className="flex items-center gap-2 font-heading text-sm font-semibold text-foreground">
              <HelpCircle className="size-4 text-muted-foreground" />
              Need Assistance?
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              If you have any questions regarding key activation or delivery,
              reach out to our 24/7 operator desk on Discord or email.
            </p>
            <div className="mt-3 flex items-center gap-2 font-mono text-xs text-primary">
              <span>Ref: {order.orderNumber}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function OrderDetailSkeleton() {
  return (
    <div className="space-y-6">
      <Skeleton className="h-28 w-full rounded-2xl bg-card" />
      <Skeleton className="h-24 w-full rounded-2xl bg-card" />
      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <Skeleton className="h-96 w-full rounded-2xl bg-card" />
        <Skeleton className="h-72 w-full rounded-2xl bg-card" />
      </div>
    </div>
  );
}

export default function OrderDetailPage({ params }: OrderDetailPageProps) {
  return (
    <main className="py-8 md:py-12">
      <Container>
        <div className="mb-6">
          <Link
            href="/orders"
            className="inline-flex items-center gap-1.5 text-xs text-muted-foreground transition hover:text-foreground"
          >
            <ArrowLeft className="size-3.5" />
            Back to Orders
          </Link>
        </div>

        <Suspense fallback={<OrderDetailSkeleton />}>
          <OrderDetailContent params={params} />
        </Suspense>
      </Container>
    </main>
  );
}
