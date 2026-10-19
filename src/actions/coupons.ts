"use server";

import { validateCoupon } from "@/lib/data";

export async function validateCouponAction(code: string, subtotalUsd: number) {
  return validateCoupon(code, subtotalUsd);
}
