"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  CheckCircle2,
  Clock3,
  CreditCard,
  Loader2,
  Minus,
  Plus,
  Tag,
  Wallet,
  X,
} from "lucide-react";
import { validateCouponAction } from "@/actions/coupons";
import { createPurchaseOrderAction } from "@/actions/orders";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { WalletConfirmDialog } from "@/components/store/wallet-confirm-dialog";
import { CheckoutLoadingOverlay } from "@/components/store/checkout-loading-overlay";
import { withNext } from "@/lib/auth";
import type { FeeConfig, ProductWithCategory } from "@/lib/data/types";
import { useDemoRole } from "@/lib/demo-session";
import {
  calcDirectTotal,
  calcTopupTotal,
  fromCents,
  toCents,
  walletCheckoutTotal,
} from "@/lib/fees";
import { formatUsd } from "@/lib/format";
import { cn } from "cn";

interface BuyPanelProps {
  product: ProductWithCategory;
  fees: FeeConfig;
  balanceUsd: number;
}

type PaymentChoice = "crypto" | "wallet";

interface AppliedCoupon {
  code: string;
  discount: number;
}

interface MockOrder {
  number: string;
  total: number;
  method: PaymentChoice;
  status: string;
}

export function BuyPanel({ product, fees, balanceUsd }: BuyPanelProps) {
  const router = useRouter();
  const role = useDemoRole();
  const isAuthenticated = Boolean(role);
  const isService = product.productType === "service";
  const isOutOfStock = product.stockAvailable === 0;
  const maxQuantity =
    product.stockAvailable === null ? 1 : Math.max(1, product.stockAvailable);

  const [quantity, setQuantity] = useState(1);
  const [method, setMethod] = useState<PaymentChoice>("crypto");
  const [couponCode, setCouponCode] = useState("");
  const [coupon, setCoupon] = useState<AppliedCoupon | null>(null);
  const [couponError, setCouponError] = useState<string | null>(null);
  const [couponLoading, setCouponLoading] = useState(false);
  const [order, setOrder] = useState<MockOrder | null>(null);

  const subtotal = fromCents(toCents(product.priceUsd) * quantity);
  const discount = coupon?.discount ?? 0;
  const discountedSubtotal = fromCents(
    Math.max(0, toCents(subtotal) - toCents(discount)),
  );
  const direct = calcDirectTotal(discountedSubtotal, fees.feeDirectPercent);
  const topup = calcTopupTotal(discountedSubtotal, fees.feeTopupPercent);
  const walletTotal = walletCheckoutTotal(discountedSubtotal);
  const activeTotal = method === "wallet" ? walletTotal : direct.total;
  const canPayWithWallet = balanceUsd >= walletTotal;
  const savings = fromCents(
    Math.max(0, toCents(direct.total) - toCents(topup.total)),
  );

  function changeQuantity(next: number) {
    const clamped = Math.min(maxQuantity, Math.max(1, next));
    setQuantity(clamped);
    setCoupon(null);
    setCouponCode("");
    setCouponError(null);
  }

  async function applyCoupon() {
    const code = couponCode.trim();
    if (!code) {
      setCouponError("Enter a coupon code.");
      return;
    }

    setCouponLoading(true);
    setCouponError(null);

    try {
      const result = await validateCouponAction(code, subtotal);
      if (!result.ok) {
        setCoupon(null);
        setCouponError(result.error);
        return;
      }

      setCoupon({ code: result.code, discount: result.discount });
      setCouponCode(result.code);
    } catch {
      setCoupon(null);
      setCouponError("Couldn't check that code. Try again.");
    } finally {
      setCouponLoading(false);
    }
  }

  function removeCoupon() {
    setCoupon(null);
    setCouponCode("");
    setCouponError(null);
  }

  const [isPlacing, setIsPlacing] = useState(false);
  const [placeError, setPlaceError] = useState<string | null>(null);
  const [showWalletConfirm, setShowWalletConfirm] = useState(false);

  function handleInitiateCheckout() {
    if (isOutOfStock || isPlacing) return;

    if (!isAuthenticated) {
      router.push(withNext("/login", `/products/${product.slug}`));
      return;
    }

    if (method === "wallet") {
      if (!canPayWithWallet) {
        router.push(withNext("/wallet/topup", `/products/${product.slug}`));
        return;
      }
      // Open the dedicated warning & confirmation layer for wallet balance
      setShowWalletConfirm(true);
      return;
    }

    // Direct crypto: execute order and show loading screen
    executeOrder();
  }

  async function executeOrder() {
    setIsPlacing(true);
    setPlaceError(null);
    setShowWalletConfirm(false);

    try {
      const res = await createPurchaseOrderAction({
        productId: product.id,
        quantity,
        paymentMethod: method === "wallet" ? "wallet_balance" : "crypto",
        couponCode: coupon?.code,
      });

      if (!res.ok) {
        setPlaceError(res.error);
        setIsPlacing(false);
        return;
      }

      if (method === "crypto") {
        router.push(`/pay/${res.order.id}`);
      } else {
        router.push(`/orders/${res.order.id}`);
      }
    } catch {
      setPlaceError("Failed to create order. Please try again.");
      setIsPlacing(false);
    }
  }

  if (order) {
    const paidWithWallet = order.method === "wallet";

    return (
      <div
        id="buy-panel"
        role="status"
        aria-live="polite"
        className="scroll-mt-24 rounded-[14px] border border-border bg-card p-5"
      >
        <div className="flex items-center gap-2.5">
          {paidWithWallet ? (
            <CheckCircle2 aria-hidden className="size-5 text-success" />
          ) : (
            <Clock3 aria-hidden className="size-5 text-warning" />
          )}
          <div>
            <h2 className="font-heading text-xl font-semibold tracking-[-0.02em] text-foreground">
              Order created.
            </h2>
            <p className="text-xs text-muted-foreground">Demo order</p>
          </div>
        </div>

        <dl className="mt-5 space-y-3 text-sm">
          <div className="flex items-center justify-between gap-4">
            <dt className="text-muted-foreground">Order</dt>
            <dd className="font-mono text-foreground">{order.number}</dd>
          </div>
          <div className="flex items-center justify-between gap-4">
            <dt className="text-muted-foreground">Method</dt>
            <dd className="text-foreground">
              {paidWithWallet ? "Wallet balance" : "Direct crypto"}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-4">
            <dt className="text-muted-foreground">Total</dt>
            <dd className="font-mono tabular-nums text-foreground">
              {formatUsd(order.total)}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-4">
            <dt className="text-muted-foreground">Status</dt>
            <dd className="text-foreground">{order.status}</dd>
          </div>
        </dl>

        <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
          This is a mock order. No payment is taken and no balance is changed.
          The payment view is the next surface in this build.
        </p>

        <Button
          type="button"
          variant="outline"
          className="mt-4 h-10 w-full rounded-lg text-sm"
          onClick={() => setOrder(null)}
        >
          Place another order
        </Button>
      </div>
    );
  }

  const ctaLabel = isOutOfStock
    ? "Out of stock"
    : !isAuthenticated
      ? "Sign in to continue"
      : method === "wallet" && !canPayWithWallet
        ? "Top up to pay with wallet"
        : method === "wallet"
          ? `Pay with wallet — ${formatUsd(activeTotal)}`
          : isService
            ? `Order service — ${formatUsd(activeTotal)}`
            : `Buy with crypto — ${formatUsd(activeTotal)}`;

  return (
    <div
      id="buy-panel"
      className="scroll-mt-24 rounded-[14px] border border-border bg-card p-5"
    >
      <div className="flex items-center justify-between gap-4">
        <h2 className="font-heading text-lg font-semibold tracking-[-0.02em] text-foreground">
          Choose payment
        </h2>
        <span className="font-sans text-[11px] uppercase tracking-[0.12em] text-muted-foreground">
          USD
        </span>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2" role="group" aria-label="Payment method">
        <button
          type="button"
          aria-pressed={method === "crypto"}
          onClick={() => setMethod("crypto")}
          disabled={isOutOfStock}
          className={cn(
            "flex flex-col items-start gap-1 rounded-lg border p-3 text-left transition disabled:cursor-not-allowed disabled:opacity-50",
            method === "crypto"
              ? "border-primary/60 bg-primary/[0.06]"
              : "border-border bg-background hover:border-primary/40",
          )}
        >
          <span className="flex items-center gap-1.5 text-[13px] font-medium text-foreground">
            <CreditCard aria-hidden className="size-3.5 text-muted-foreground" />
            Direct crypto
          </span>
          <span className="font-mono text-[11px] text-muted-foreground">
            +{fees.feeDirectPercent}% fee
          </span>
        </button>

        <button
          type="button"
          aria-pressed={method === "wallet"}
          onClick={() => setMethod("wallet")}
          disabled={isOutOfStock}
          className={cn(
            "flex flex-col items-start gap-1 rounded-lg border p-3 text-left transition disabled:cursor-not-allowed disabled:opacity-50",
            method === "wallet"
              ? "border-primary/60 bg-primary/[0.06]"
              : "border-border bg-background hover:border-primary/40",
          )}
        >
          <span className="flex items-center gap-1.5 text-[13px] font-medium text-foreground">
            <Wallet aria-hidden className="size-3.5 text-info" />
            Wallet balance
          </span>
          <span
            className={cn(
              "font-mono text-[11px]",
              canPayWithWallet ? "text-muted-foreground" : "text-warning",
            )}
          >
            {canPayWithWallet
              ? `Demo ${formatUsd(balanceUsd)}`
              : `Demo ${formatUsd(balanceUsd)} · top up`}
          </span>
        </button>
      </div>

      <div className="mt-4 flex items-center justify-between gap-4">
        <span className="text-[13px] font-medium text-foreground">Quantity</span>
        {isService ? (
          <span className="font-mono text-xs text-muted-foreground">
            1 · Service
          </span>
        ) : (
          <div className="flex items-center gap-1">
            <button
              type="button"
              aria-label="Decrease quantity"
              onClick={() => changeQuantity(quantity - 1)}
              disabled={isOutOfStock || quantity <= 1}
              className="grid size-8 place-items-center rounded-md border border-border text-muted-foreground transition hover:border-primary/50 hover:text-foreground disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Minus className="size-3.5" />
            </button>
            <span className="w-8 text-center font-mono text-sm tabular-nums text-foreground">
              {quantity}
            </span>
            <button
              type="button"
              aria-label="Increase quantity"
              onClick={() => changeQuantity(quantity + 1)}
              disabled={isOutOfStock || quantity >= maxQuantity}
              className="grid size-8 place-items-center rounded-md border border-border text-muted-foreground transition hover:border-primary/50 hover:text-foreground disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Plus className="size-3.5" />
            </button>
          </div>
        )}
      </div>

      <div className="mt-4">
        <label
          htmlFor="coupon-code"
          className="text-[13px] font-medium text-foreground"
        >
          Coupon code
        </label>
        <div className="mt-2 flex gap-2">
          <Input
            id="coupon-code"
            name="coupon"
            type="text"
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            maxLength={20}
            placeholder="e.g. WELCOME10"
            value={couponCode}
            onChange={(event) => {
              setCouponCode(event.target.value.toUpperCase());
              if (couponError) setCouponError(null);
            }}
            disabled={couponLoading || isOutOfStock}
            aria-invalid={couponError ? true : undefined}
            aria-describedby={couponError ? "coupon-error" : undefined}
            className="h-10 rounded-lg px-3 font-mono text-sm"
          />
          <Button
            type="button"
            variant="outline"
            className="h-10 shrink-0 rounded-lg px-3 text-xs"
            onClick={applyCoupon}
            disabled={couponLoading || isOutOfStock}
            aria-busy={couponLoading}
          >
            {couponLoading ? (
              <Loader2 className="size-3.5 animate-spin" />
            ) : (
              "Apply"
            )}
          </Button>
        </div>

        {couponError ? (
          <p
            id="coupon-error"
            role="alert"
            className="mt-2 flex items-start gap-1.5 text-xs text-danger"
          >
            <AlertCircle className="mt-0.5 size-3.5 shrink-0" />
            {couponError}
          </p>
        ) : null}

        {coupon ? (
          <div className="mt-2 flex items-center justify-between gap-3 rounded-md border border-success/25 bg-success/[0.06] px-2.5 py-1.5 text-xs">
            <span className="flex items-center gap-1.5 text-foreground">
              <Tag aria-hidden className="size-3.5 text-success" />
              {coupon.code}
              <span className="text-success">
                −{formatUsd(coupon.discount)}
              </span>
            </span>
            <button
              type="button"
              onClick={removeCoupon}
              aria-label="Remove coupon"
              className="text-muted-foreground transition hover:text-foreground"
            >
              <X className="size-3.5" />
            </button>
          </div>
        ) : null}
      </div>

      <dl className="mt-4 space-y-2 border-t border-border pt-4 text-sm">
        <div className="flex items-center justify-between gap-4">
          <dt className="text-muted-foreground">Subtotal</dt>
          <dd className="font-mono tabular-nums text-foreground">
            {formatUsd(subtotal)}
          </dd>
        </div>
        {coupon ? (
          <div className="flex items-center justify-between gap-4">
            <dt className="text-success">Discount</dt>
            <dd className="font-mono tabular-nums text-success">
              −{formatUsd(coupon.discount)}
            </dd>
          </div>
        ) : null}
        <div className="flex items-center justify-between gap-4">
          <dt className="text-muted-foreground">
            {method === "wallet"
              ? "Wallet fee"
              : `Fee (${fees.feeDirectPercent}%)`}
          </dt>
          <dd className="font-mono tabular-nums text-foreground">
            {method === "wallet" ? "0.00%" : formatUsd(direct.feeAmount)}
          </dd>
        </div>
        <div className="flex items-center justify-between gap-4 border-t border-border pt-2">
          <dt className="font-medium text-foreground">Total</dt>
          <dd className="font-mono text-base font-medium tabular-nums text-foreground">
            {formatUsd(activeTotal)}
          </dd>
        </div>
      </dl>

      <div className="mt-4 border-t border-border pt-4">
        <div className="flex items-center justify-between gap-3">
          <p className="text-xs font-medium text-foreground">Fee comparison</p>
          <p className="font-mono text-xs text-[#c4b5fd]">
            Save {formatUsd(savings)} with wallet
          </p>
        </div>
        <div className="mt-2 space-y-1.5">
          <FeeRow
            label="Direct purchase"
            fee={`+${fees.feeDirectPercent}%`}
            total={direct.total}
            selected={method === "crypto"}
          />
          <FeeRow
            label="Wallet top-up"
            fee={`+${fees.feeTopupPercent}%`}
            total={topup.total}
          />
          <FeeRow
            label="Wallet checkout"
            fee="0%"
            total={walletTotal}
            selected={method === "wallet"}
          />
        </div>
      </div>

      {placeError ? (
        <div className="mt-3 flex items-center gap-2 rounded-lg border border-danger/40 bg-danger/10 px-3 py-2 text-xs text-danger">
          <AlertCircle className="size-4 shrink-0" />
          <span>{placeError}</span>
        </div>
      ) : null}

      <Button
        type="button"
        className="mt-5 h-11 w-full gap-2 rounded-lg text-sm"
        onClick={handleInitiateCheckout}
        disabled={isOutOfStock || isPlacing}
      >
        {isPlacing ? (
          <>
            <Loader2 className="size-4 animate-spin" />
            Creating order...
          </>
        ) : (
          ctaLabel
        )}
      </Button>

      <p className="mt-2 text-center text-xs leading-relaxed text-muted-foreground">
        Fees are added on top and locked when the order is created. Demo build:
        no payment is taken.
      </p>

      {/* Warning and Confirmation Dialog for Wallet Purchase */}
      <WalletConfirmDialog
        open={showWalletConfirm}
        onOpenChange={setShowWalletConfirm}
        product={product}
        quantity={quantity}
        subtotal={subtotal}
        discount={discount}
        couponCode={coupon?.code}
        totalUsd={walletTotal}
        currentBalanceUsd={balanceUsd}
        isProcessing={isPlacing}
        onConfirm={executeOrder}
      />

      {/* Loading Screen Overlay during Order Creation & Route Transition */}
      <CheckoutLoadingOverlay
        open={isPlacing}
        method={method}
        productName={product.name}
        totalUsd={activeTotal}
      />
    </div>
  );
}

interface FeeRowProps {
  label: string;
  fee: string;
  total: number;
  selected?: boolean;
}

function FeeRow({ label, fee, total, selected }: FeeRowProps) {
  return (
    <div
      className={cn(
        "flex items-center justify-between gap-3 rounded-md px-2 py-1.5 text-xs",
        selected && "bg-primary/[0.06]",
      )}
    >
      <span className="flex min-w-0 items-center gap-2 text-muted-foreground">
        <span className="truncate">{label}</span>
        <span className="font-mono text-[11px]">{fee}</span>
      </span>
      <span className="font-mono tabular-nums text-foreground/85">
        {formatUsd(total)}
      </span>
    </div>
  );
}
