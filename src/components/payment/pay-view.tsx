"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  Check,
  CheckCircle2,
  Clock,
  Coins,
  Copy,
  MessageSquare,
  Package,
  RefreshCw,
  ShieldAlert,
  Sparkles,
  Wallet,
} from "lucide-react";
import { setPaymentStatusAction } from "@/actions/orders";
import { CopyField } from "@/components/payment/copy-field";
import { PaymentCountdown } from "@/components/payment/payment-countdown";
import { PaymentStatusStepper } from "@/components/payment/payment-status-stepper";
import { QrCode } from "@/components/payment/qr-code";
import { Button } from "@/components/ui/button";
import {
  SUPPORTED_CRYPTO_CURRENCIES,
  type CryptoCurrencyOption,
} from "@/lib/constants";
import { formatUsd } from "@/lib/format";
import type { Order, PaymentStatus } from "@/lib/data/types";
import { cn } from "cn";

interface PayViewProps {
  order: Order;
}

export function PayView({ order: initialOrder }: PayViewProps) {
  const router = useRouter();
  const [order, setOrder] = useState<Order>(initialOrder);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isSimulating, setIsSimulating] = useState(false);
  const [amountCopied, setAmountCopied] = useState(false);
  const [totalUsdCopied, setTotalUsdCopied] = useState(false);
  const [remainingCopied, setRemainingCopied] = useState(false);

  // Initialize selected coin from order payment or fallback to USDT TRC20
  const initialCoin: CryptoCurrencyOption =
    SUPPORTED_CRYPTO_CURRENCIES.find(
      (c) =>
        c.asset === initialOrder.payment?.payCurrency &&
        c.network === initialOrder.payment?.payNetwork,
    ) ??
    SUPPORTED_CRYPTO_CURRENCIES.find(
      (c) => c.asset === initialOrder.payment?.payCurrency,
    ) ??
    SUPPORTED_CRYPTO_CURRENCIES[0];

  const [selectedCoinId, setSelectedCoinId] = useState<string>(initialCoin.id);
  const currentCoin: CryptoCurrencyOption =
    SUPPORTED_CRYPTO_CURRENCIES.find((c) => c.id === selectedCoinId) ??
    SUPPORTED_CRYPTO_CURRENCIES[0];

  const payment = order.payment;
  const status: PaymentStatus = payment?.status ?? "waiting";
  const isPaid =
    status === "finished" ||
    status === "confirmed" ||
    order.status === "fulfilled" ||
    order.status === "paid";
  const isExpired = status === "expired" || order.status === "expired";
  const isOnHold = status === "hold" || order.status === "on_hold";
  const isPartiallyPaid = status === "partially_paid";

  const asset = currentCoin.asset;
  const network = currentCoin.network;
  const networkName = currentCoin.networkName;
  const address = currentCoin.address;
  const confirmations = currentCoin.confirmations;

  // Invoice total in USD
  const invoiceUsd = payment?.priceAmountUsd ?? order.totalUsd;

  // Calculate dynamic crypto amount from invoice USD
  const amountCrypto = Number(
    (invoiceUsd / currentCoin.rateUsd).toFixed(currentCoin.decimals),
  );

  // Actually paid tracking
  const actuallyPaidCrypto = payment?.actuallyAmount ?? 0;
  const actuallyPaidUsd =
    payment?.actuallyAmount != null
      ? currentCoin.asset === "USDT" || currentCoin.asset === "USDC"
        ? payment.actuallyAmount
        : Math.round(payment.actuallyAmount * currentCoin.rateUsd * 100) / 100
      : 0;

  const isOverpaid =
    isPaid &&
    (actuallyPaidUsd > invoiceUsd ||
      actuallyPaidCrypto > (payment?.expectedAmount ?? amountCrypto));
  const overpayDiffUsd = isOverpaid
    ? Math.round(Math.max(0, actuallyPaidUsd - invoiceUsd) * 100) / 100
    : 0;

  const remainingUsd = isPartiallyPaid
    ? Math.max(0, Math.round((invoiceUsd - actuallyPaidUsd) * 100) / 100)
    : 0;
  const remainingToPayCrypto = isPartiallyPaid
    ? Number((remainingUsd / currentCoin.rateUsd).toFixed(currentCoin.decimals))
    : 0;

  const qrUri = `${asset.toLowerCase()}:${address}?amount=${amountCrypto}`;

  // Simulate auto-polling every 6 seconds if not in terminal state
  useEffect(() => {
    if (isPaid || isExpired || isOnHold) return;

    const timer = setInterval(() => {
      router.refresh();
    }, 6000);

    return () => clearInterval(timer);
  }, [isPaid, isExpired, isOnHold, router]);

  async function handleCopyAmount(val: string) {
    try {
      await navigator.clipboard.writeText(val);
      setAmountCopied(true);
      setTimeout(() => setAmountCopied(false), 2000);
    } catch {
      // Fallback
    }
  }

  async function handleCopyTotalUsd(val: string) {
    try {
      await navigator.clipboard.writeText(val);
      setTotalUsdCopied(true);
      setTimeout(() => setTotalUsdCopied(false), 2000);
    } catch {
      // Fallback
    }
  }

  async function handleCopyRemaining(val: string) {
    try {
      await navigator.clipboard.writeText(val);
      setRemainingCopied(true);
      setTimeout(() => setRemainingCopied(false), 2000);
    } catch {
      // Fallback
    }
  }

  async function handleSimulate(
    newStatus: PaymentStatus,
    customActuallyAmount?: number,
  ) {
    setIsSimulating(true);
    try {
      const res = await setPaymentStatusAction(
        order.id,
        newStatus,
        customActuallyAmount,
      );
      if (res.ok) {
        setOrder(res.order);
        router.refresh();
      }
    } finally {
      setIsSimulating(false);
    }
  }

  async function handleManualRefresh() {
    setIsRefreshing(true);
    router.refresh();
    setTimeout(() => setIsRefreshing(false), 800);
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1.4fr_1fr]">
      {/* Left: Payment Action Card */}
      <div className="space-y-6">
        <div className="rounded-2xl border border-border bg-card p-6 md:p-8">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <span className="font-sans text-[11px] font-semibold uppercase tracking-[0.14em] text-info">
                Crypto Settlement
              </span>
              <h2 className="mt-1 font-heading text-2xl font-bold tracking-tight text-foreground">
                Pay with {currentCoin.name} ({asset})
              </h2>
            </div>
            {payment?.expiresAt ? (
              <PaymentCountdown expiresAt={payment.expiresAt} />
            ) : null}
          </div>

          <div className="mt-6">
            <PaymentStatusStepper status={status} />
          </div>

          {/* Terminal State Panels */}
          {isPaid ? (
            <div className="mt-6 rounded-xl border border-success/40 bg-success/10 p-5 text-center">
              <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-success/20 text-success">
                <CheckCircle2 className="size-6" />
              </div>
              <h3 className="mt-3 font-heading text-lg font-bold text-foreground">
                Payment Detected & Confirmed!
              </h3>
              <p className="mt-1 text-xs text-muted-foreground">
                {order.purpose === "wallet_topup"
                  ? isOverpaid
                    ? `Your top-up of ${formatUsd(order.subtotal)} plus overpayment credit of ${formatUsd(overpayDiffUsd)} have both been credited to your wallet balance.`
                    : `Your wallet balance has been credited with ${formatUsd(order.subtotal)}.`
                  : "Your digital goods have been processed and your access keys are ready."}
              </p>

              {/* Overpayment details if customer sent more */}
              {isOverpaid ? (
                <div className="mt-4 rounded-xl border border-info/40 bg-info/10 p-3.5 text-left text-xs">
                  <div className="flex items-start gap-2.5">
                    <Sparkles className="size-4 shrink-0 text-info mt-0.5" />
                    <div>
                      <p className="font-semibold text-info">
                        Overpayment Detected (+{formatUsd(overpayDiffUsd)})
                      </p>
                      <p className="mt-1 text-muted-foreground leading-relaxed">
                        {order.purpose === "wallet_topup"
                          ? `You sent ${formatUsd(actuallyPaidUsd)} (invoice was ${formatUsd(invoiceUsd)}). Your top-up of ${formatUsd(order.subtotal)} plus the excess ${formatUsd(overpayDiffUsd)} overpayment have both been credited to your wallet balance.`
                          : `You sent ${formatUsd(actuallyPaidUsd)} (invoice was ${formatUsd(invoiceUsd)}). The excess ${formatUsd(overpayDiffUsd)} has been automatically credited to your wallet balance.`}
                      </p>
                    </div>
                  </div>
                </div>
              ) : null}

              <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                <Link
                  href={
                    order.purpose === "wallet_topup"
                      ? "/wallet"
                      : `/orders/${order.id}`
                  }
                  className="inline-flex h-10 items-center gap-2 rounded-xl bg-success px-5 text-xs font-semibold text-background hover:bg-success/90"
                >
                  {order.purpose === "wallet_topup"
                    ? "View Wallet Balance"
                    : "Reveal Order Keys"}
                  <ArrowRight className="size-3.5" />
                </Link>
                <Link
                  href={`/orders/${order.id}#order-chat`}
                  className="inline-flex h-10 items-center gap-2 rounded-xl border border-border bg-card px-4 text-xs font-semibold text-foreground hover:bg-secondary/80 hover:border-primary/40 transition"
                >
                  <MessageSquare className="size-3.5 text-primary" />
                  Order Chat & Dispatch
                </Link>
                <Link
                  href="/products"
                  className="inline-flex h-10 items-center gap-2 rounded-xl border border-border bg-secondary px-4 text-xs font-medium text-foreground hover:bg-secondary/80"
                >
                  Continue Shopping
                </Link>
              </div>
            </div>
          ) : isOnHold ? (
            <div className="mt-6 rounded-xl border border-danger/40 bg-danger/10 p-5">
              <div className="flex items-start gap-3">
                <ShieldAlert className="size-5 shrink-0 text-danger" />
                <div>
                  <h3 className="font-heading text-sm font-semibold text-danger">
                    Payment Received — Compliance Review Required
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                    Our automated AML risk screening flagged this transaction for
                    manual operator verification. Please allow up to 30 minutes. If
                    rejected, funds will be refunded to your wallet balance.
                  </p>
                  <p className="mt-2 font-mono text-[11px] text-danger/80">
                    Risk Code: AML-88-HIGH · Ref: {order.orderNumber}
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2.5">
                    <Link
                      href={`/orders/${order.id}#order-chat`}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-danger/40 bg-card/80 px-3.5 py-1.5 text-xs font-medium text-danger hover:bg-danger/10 transition"
                    >
                      <MessageSquare className="size-3.5" />
                      Contact Compliance & Dispatch via Chat
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          ) : isExpired ? (
            <div className="mt-6 rounded-xl border border-border bg-secondary/60 p-5 text-center">
              <div className="mx-auto flex size-10 items-center justify-center rounded-full bg-muted text-muted-foreground">
                <Clock className="size-5" />
              </div>
              <h3 className="mt-3 font-heading text-base font-semibold text-foreground">
                Invoice Expired
              </h3>
              <p className="mt-1 text-xs text-muted-foreground">
                The 20-minute exchange rate lock for this invoice has expired. Do not
                send crypto to this address. Any partial payments detected will be
                automatically refunded to your personal wallet vault.
              </p>
              <div className="mt-4 flex justify-center">
                <Link
                  href={
                    order.purpose === "wallet_topup"
                      ? "/wallet/topup"
                      : `/products`
                  }
                  className="inline-flex h-9 items-center gap-2 rounded-lg bg-primary px-4 text-xs font-semibold text-primary-foreground hover:bg-primary/90"
                >
                  Create New Invoice
                </Link>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              {/* NOWPayments Multi-Currency Rail Switcher */}
              <div className="rounded-xl border border-border/80 bg-secondary/30 p-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                    <Coins className="size-3.5 text-info" />
                    <span>Choose Payment Coin & Network</span>
                  </div>
                  <span className="font-mono text-[10px] text-muted-foreground">
                    NOWPayments Gateway
                  </span>
                </div>
                <div className="mt-2.5 grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4">
                  {SUPPORTED_CRYPTO_CURRENCIES.map((coin) => {
                    const isSelected = coin.id === currentCoin.id;
                    const coinAmount = Number(
                      (order.totalUsd / coin.rateUsd).toFixed(coin.decimals),
                    );
                    return (
                      <button
                        key={coin.id}
                        type="button"
                        onClick={() => setSelectedCoinId(coin.id)}
                        className={cn(
                          "group relative flex flex-col items-start rounded-xl border p-2.5 text-left transition",
                          isSelected
                            ? "border-primary bg-primary/10 text-primary shadow-sm shadow-primary/10"
                            : "border-border bg-card/60 text-foreground hover:border-border/90 hover:bg-secondary/70",
                        )}
                      >
                        <div className="flex w-full items-center justify-between gap-1">
                          <span className="font-heading text-xs font-bold text-foreground group-hover:text-primary">
                            {coin.asset}
                          </span>
                          <span className="rounded bg-secondary px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-wider text-muted-foreground">
                            {coin.network}
                          </span>
                        </div>
                        <span className="mt-1 font-mono text-xs font-semibold tabular-nums text-foreground">
                          {coinAmount}{" "}
                          <span className="text-[10px] text-muted-foreground font-normal">
                            {coin.asset}
                          </span>
                        </span>
                        <span className="mt-0.5 truncate text-[10px] text-muted-foreground w-full">
                          {coin.networkName}
                        </span>
                      </button>
                    );
                  })}
                </div>
                <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-border/40 pt-2 text-[11px] text-muted-foreground">
                  <span>
                    Active:{" "}
                    <strong className="text-foreground">
                      {currentCoin.name} ({currentCoin.asset})
                    </strong>{" "}
                    via <strong>{currentCoin.networkName}</strong>
                  </span>
                  <span className="font-mono text-info">
                    Rate: 1 {currentCoin.asset} ≈ {formatUsd(currentCoin.rateUsd)}
                  </span>
                </div>
              </div>

              {/* Mandatory Payment & Expiry Callout */}
              <div className="rounded-xl border border-warning/40 bg-warning/5 p-4 text-xs text-foreground/90">
                <div className="flex items-start gap-3">
                  <AlertCircle className="size-4 shrink-0 text-warning mt-0.5" />
                  <div className="leading-relaxed">
                    <p className="font-semibold text-foreground">
                      Important Payment Notice
                    </p>
                    <p className="mt-0.5 text-muted-foreground">
                      Complete payment before this request expires and ensure you transfer the <strong>exact total amount of {amountCrypto} {asset}</strong> displayed below.
                    </p>
                  </div>
                </div>
              </div>

              {/* Partial Payment Alert if Underpaid */}
              {isPartiallyPaid ? (
                <div className="rounded-xl border border-warning/50 bg-warning/10 p-4 space-y-3">
                  <div className="flex items-start gap-3">
                    <AlertCircle className="size-5 shrink-0 text-warning mt-0.5" />
                    <div className="flex-1">
                      <p className="text-xs font-bold uppercase tracking-wider text-warning">
                        Partial Payment Received (Below Required Amount)
                      </p>
                      <p className="mt-1 text-xs text-muted-foreground leading-relaxed">
                        Received{" "}
                        <strong className="text-foreground">
                          {actuallyPaidCrypto} {asset}
                        </strong>{" "}
                        (≈ {formatUsd(actuallyPaidUsd)}) of the required{" "}
                        <strong className="text-foreground">
                          {amountCrypto} {asset}
                        </strong>{" "}
                        (≈ {formatUsd(order.totalUsd)}). The order <strong>will not confirm</strong> until the remaining balance is paid. Please complete payment before the invoice timer expires.
                      </p>
                    </div>
                  </div>

                  <div className="rounded-lg border border-warning/30 bg-card/60 p-3 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <span className="text-[11px] text-muted-foreground">
                        Remaining Balance Due:
                      </span>
                      <div className="font-mono text-base font-bold text-warning">
                        {remainingToPayCrypto} {asset}{" "}
                        <span className="text-xs font-normal text-muted-foreground">
                          (≈ {formatUsd(remainingUsd)})
                        </span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        handleCopyRemaining(remainingToPayCrypto.toString())
                      }
                      className="inline-flex items-center gap-1.5 rounded-lg border border-warning/40 bg-warning/15 px-3 py-1.5 font-mono text-xs text-warning hover:bg-warning/25 transition"
                    >
                      {remainingCopied ? (
                        <>
                          <Check className="size-3.5 text-success" />
                          <span className="text-success font-medium">Copied!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="size-3.5" />
                          <span>Copy Remaining Due</span>
                        </>
                      )}
                    </button>
                  </div>

                  <p className="text-[11px] text-muted-foreground">
                    *If the remaining balance is not paid before invoice expiration, the funds already received will be automatically refunded to your wallet vault.
                  </p>
                </div>
              ) : null}

              {/* Active Payment Form: QR + Address + Copyable Exact Amount */}
              <div className="grid gap-6 sm:grid-cols-[180px_1fr] sm:items-center">
                <div className="flex justify-center">
                  <QrCode value={qrUri} size={160} />
                </div>

                <div className="space-y-4">
                  {/* Copyable Exact Amount to Send */}
                  <div className="rounded-xl border border-border/80 bg-secondary/50 p-3.5">
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span className="font-medium text-foreground">
                        Exact Amount to Send ({asset})
                      </span>
                      <span className="font-mono text-[11px] text-info">
                        Rate locked ({confirmations})
                      </span>
                    </div>
                    <div className="mt-2 flex items-center justify-between gap-3">
                      <div className="flex items-baseline gap-2">
                        <span className="font-mono text-2xl font-bold tabular-nums text-foreground">
                          {amountCrypto}
                        </span>
                        <span className="font-mono text-sm font-semibold text-info">
                          {asset}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          (≈ {formatUsd(order.totalUsd)})
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleCopyAmount(amountCrypto.toString())}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-border/80 bg-card px-2.5 py-1.5 font-mono text-xs text-muted-foreground transition hover:border-primary/50 hover:bg-secondary hover:text-foreground"
                        title="Copy exact amount"
                      >
                        {amountCopied ? (
                          <>
                            <Check className="size-3.5 text-success" />
                            <span className="text-success font-medium">Copied!</span>
                          </>
                        ) : (
                          <>
                            <Copy className="size-3.5" />
                            <span>Copy Exact Price</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  <CopyField
                    label={`Deposit Address (${networkName})`}
                    value={address}
                  />
                </div>
              </div>
            </div>
          )}

          {/* Action Bar */}
          {!isPaid && !isExpired ? (
            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-border/80 pt-4">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <span className="size-2 rounded-full bg-info animate-pulse" />
                <span>Checking blockchain every 6s...</span>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleManualRefresh}
                disabled={isRefreshing}
                className="gap-1.5 rounded-lg text-xs"
              >
                <RefreshCw
                  className={cn("size-3.5", isRefreshing && "animate-spin")}
                />
                I&apos;ve Sent Funds / Refresh
              </Button>
            </div>
          ) : null}
        </div>

        {/* Demo Simulation Controls */}
        <div className="rounded-2xl border border-primary/30 bg-primary/5 p-4 sm:p-5">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-primary">
            <Sparkles className="size-4" />
            <span>Interactive Demo Controls (Mock Mode)</span>
          </div>
          <p className="mt-1 text-xs text-muted-foreground">
            Test how the settlement engine responds to exact, overpaid, underpaid, or expired payments:
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={isSimulating}
              onClick={() => handleSimulate("waiting")}
              className="rounded-lg border border-border bg-card px-3 py-1.5 text-xs text-foreground hover:bg-secondary"
            >
              Set Waiting
            </button>
            <button
              type="button"
              disabled={isSimulating}
              onClick={() => handleSimulate("confirming")}
              className="rounded-lg border border-primary/40 bg-card px-3 py-1.5 text-xs text-primary hover:bg-primary/10"
            >
              Simulate Confirming
            </button>
            <button
              type="button"
              disabled={isSimulating}
              onClick={() => handleSimulate("finished")}
              className="rounded-lg border border-success/40 bg-success/10 px-3 py-1.5 text-xs font-medium text-success hover:bg-success/20"
            >
              Simulate Paid (Exact)
            </button>
            <button
              type="button"
              disabled={isSimulating}
              onClick={() => handleSimulate("finished", invoiceUsd + 5)}
              className="rounded-lg border border-info/40 bg-info/10 px-3 py-1.5 text-xs font-medium text-info hover:bg-info/20"
            >
              Simulate Overpaid (+ $5.00)
            </button>
            <button
              type="button"
              disabled={isSimulating}
              onClick={() =>
                handleSimulate(
                  "partially_paid",
                  Math.round(invoiceUsd * 50) / 100,
                )
              }
              className="rounded-lg border border-warning/40 bg-warning/10 px-3 py-1.5 text-xs text-warning hover:bg-warning/20"
            >
              Simulate Underpaid (- 50%)
            </button>
            <button
              type="button"
              disabled={isSimulating}
              onClick={() => handleSimulate("hold")}
              className="rounded-lg border border-danger/40 bg-danger/10 px-3 py-1.5 text-xs text-danger hover:bg-danger/20"
            >
              Simulate AML Hold
            </button>
            <button
              type="button"
              disabled={isSimulating}
              onClick={() => handleSimulate("expired")}
              className="rounded-lg border border-border bg-card px-3 py-1.5 text-xs text-muted-foreground hover:bg-secondary"
            >
              Simulate Expired
            </button>
          </div>
        </div>
      </div>

      {/* Right: Order Summary */}
      <div className="space-y-6">
        <div className="rounded-2xl border border-border bg-card p-6">
          <div className="flex items-center justify-between border-b border-border/80 pb-4">
            <div>
              <p className="text-xs text-muted-foreground">Order Reference</p>
              <p className="font-mono text-sm font-bold text-foreground">
                {order.orderNumber}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Link
                href={`/orders/${order.id}#order-chat`}
                className="inline-flex items-center gap-1 rounded-md border border-border/70 bg-card px-2 py-1 text-[11px] font-medium text-foreground hover:border-primary/40 hover:text-primary transition"
                title="Open Order Chat & Delivery Dispatch"
              >
                <MessageSquare className="size-3 text-primary" />
                <span>Chat</span>
              </Link>
              <span className="rounded-md border border-border bg-secondary px-2 py-0.5 font-mono text-[11px] text-muted-foreground uppercase">
                {order.purpose === "wallet_topup" ? "Top-up" : "Purchase"}
              </span>
            </div>
          </div>

          {/* Line item */}
          <div className="mt-4 flex items-center gap-3">
            <div className="flex size-11 items-center justify-center rounded-xl border border-border bg-secondary text-primary">
              {order.purpose === "wallet_topup" ? (
                <Wallet className="size-5 text-info" />
              ) : (
                <Package className="size-5 text-primary" />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate font-heading text-sm font-semibold text-foreground">
                {order.purpose === "wallet_topup"
                  ? `Wallet Credit ($${order.subtotal.toFixed(2)})`
                  : order.product?.name ?? "Digital Gaming Item"}
              </p>
              <p className="text-xs text-muted-foreground">
                Qty: {order.quantity} × {formatUsd(order.unitPriceUsd)}
              </p>
            </div>
          </div>

          {/* Fee math breakdown */}
          <dl className="mt-5 space-y-2 border-t border-border/80 pt-4 text-xs">
            <div className="flex items-center justify-between text-muted-foreground">
              <span>Subtotal</span>
              <span className="font-mono tabular-nums text-foreground">
                {formatUsd(order.subtotal)}
              </span>
            </div>
            {order.discountAmount > 0 ? (
              <div className="flex items-center justify-between text-success">
                <span>Coupon discount ({order.couponCode})</span>
                <span className="font-mono tabular-nums">
                  −{formatUsd(order.discountAmount)}
                </span>
              </div>
            ) : null}
            <div className="flex items-center justify-between text-muted-foreground">
              <span>
                {order.purpose === "wallet_topup"
                  ? "Top-up fee"
                  : "Direct crypto fee"}{" "}
                ({order.feePercent}%)
              </span>
              <span className="font-mono tabular-nums text-foreground">
                +{formatUsd(order.feeAmount)}
              </span>
            </div>
            <div className="border-t border-border pt-2 flex items-center justify-between text-sm font-semibold">
              <div>
                <span className="text-foreground">Total Amount Due</span>
                <span className="block text-[10px] font-normal text-muted-foreground">
                  (Includes fee & rate lock)
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-base font-bold tabular-nums text-foreground">
                  {formatUsd(order.totalUsd)}
                </span>
                <button
                  type="button"
                  onClick={() => handleCopyTotalUsd(order.totalUsd.toFixed(2))}
                  className="p-1.5 rounded-lg border border-border/70 text-muted-foreground hover:bg-secondary hover:text-foreground transition"
                  title="Copy total USD price"
                >
                  {totalUsdCopied ? (
                    <Check className="size-3.5 text-success" />
                  ) : (
                    <Copy className="size-3.5" />
                  )}
                </button>
              </div>
            </div>
          </dl>
        </div>

        {/* Dealing Desk Safeguards & Narrative */}
        <div className="rounded-2xl border border-border bg-card p-6 text-xs text-muted-foreground space-y-3">
          <p className="font-heading text-xs font-semibold uppercase tracking-[0.1em] text-foreground">
            Dealing Desk Safeguards
          </p>
          <div className="space-y-2 leading-relaxed">
            <p>
              • <strong>Exact Amount Required:</strong> You must transfer the exact total amount displayed ({amountCrypto} {asset} / {formatUsd(invoiceUsd)}).
            </p>
            <p>
              • <strong>Rate Lock & Expiration:</strong> Complete payment before this 20-minute request expires to guarantee the locked exchange rate (1 {asset} = {formatUsd(currentCoin.rateUsd)}).
            </p>
            <p>
              • <strong>Underpayment Policy:</strong> Transfers below the required amount <strong>will not confirm the order</strong>. You must pay the remaining balance before expiration. If the invoice expires unpaid, any partial amount received is automatically credited to your personal wallet vault.
            </p>
            <p>
              • <strong>Overpayment Reconciliation:</strong> If you send more than the required total, the excess difference is automatically credited to your wallet balance under overpayment credit.
            </p>
            <p>
              • <strong>Supported Network:</strong> Send only {asset} over the {networkName} ({network}) network. Deposits sent over other networks cannot be recovered.
            </p>
            <p>
              • <strong>Confirmation Speed:</strong> Network settlement takes approximately {confirmations} on {networkName}.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
