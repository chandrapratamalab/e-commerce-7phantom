export interface FeeQuote {
  subtotal: number;
  feePercent: number;
  feeAmount: number;
  total: number;
}

export interface TopupQuote {
  amount: number;
  feePercent: number;
  feeAmount: number;
  total: number;
  credited: number;
}

export function toCents(amountUsd: number): number {
  return Math.round(amountUsd * 100);
}

export function fromCents(cents: number): number {
  return cents / 100;
}

/** Direct crypto purchase: fee is added on top of the subtotal. */
export function calcDirectTotal(
  subtotalUsd: number,
  feePercent: number,
): FeeQuote {
  const subtotal = toCents(subtotalUsd);
  const fee = Math.round(subtotal * (feePercent / 100));

  return {
    subtotal: fromCents(subtotal),
    feePercent,
    feeAmount: fromCents(fee),
    total: fromCents(subtotal + fee),
  };
}

/** Wallet top-up: fee is added on top; the requested amount is credited. */
export function calcTopupTotal(
  amountUsd: number,
  feePercent: number,
): TopupQuote {
  const amount = toCents(amountUsd);
  const fee = Math.round(amount * (feePercent / 100));

  return {
    amount: fromCents(amount),
    feePercent,
    feeAmount: fromCents(fee),
    total: fromCents(amount + fee),
    credited: fromCents(amount),
  };
}

/** Wallet checkout never adds a fee. */
export function walletCheckoutTotal(subtotalUsd: number): number {
  return fromCents(toCents(subtotalUsd));
}

export interface CouponLike {
  discountType: "percent" | "fixed";
  discountValue: number;
}

/** Coupons reduce the subtotal before the purchase fee is applied. */
export function applyCoupon(
  subtotalUsd: number,
  coupon: CouponLike,
): { discount: number; total: number } {
  const subtotal = toCents(subtotalUsd);
  const rawDiscount =
    coupon.discountType === "percent"
      ? Math.round(subtotal * (coupon.discountValue / 100))
      : toCents(coupon.discountValue);
  const discount = Math.min(subtotal, Math.max(0, rawDiscount));

  return {
    discount: fromCents(discount),
    total: fromCents(subtotal - discount),
  };
}
