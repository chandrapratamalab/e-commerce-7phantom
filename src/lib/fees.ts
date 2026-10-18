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
