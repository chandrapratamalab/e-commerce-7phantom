"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { mockDb } from "@/lib/data/mock/db";
import type { PaymentStatus } from "@/lib/data/types";

export async function createPurchaseOrderAction(draft: {
  productId: string;
  quantity: number;
  paymentMethod: "crypto" | "wallet_balance";
  couponCode?: string;
  userId?: string;
  currencyId?: string;
}) {
  try {
    const order = mockDb.createPurchaseOrder(draft);
    revalidatePath("/orders");
    revalidatePath("/wallet");
    revalidateTag("products", "max");
    return { ok: true as const, order };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to create order";
    return { ok: false as const, error: message };
  }
}

export async function createTopupOrderAction(
  amountUsd: number,
  currencyId?: string,
) {
  try {
    const order = mockDb.createTopupOrder(amountUsd, "usr_customer", currencyId);
    revalidatePath("/orders");
    revalidatePath("/wallet");
    return { ok: true as const, order };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to create topup";
    return { ok: false as const, error: message };
  }
}

export async function setPaymentStatusAction(
  orderId: string,
  status: PaymentStatus,
  actuallyAmount?: number,
) {
  try {
    const order = mockDb.setPaymentStatus(orderId, status, actuallyAmount);
    revalidatePath(`/pay/${orderId}`);
    revalidatePath("/orders");
    revalidatePath("/wallet");
    revalidatePath("/admin");
    revalidatePath("/", "layout");
    return { ok: true as const, order };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to update payment status";
    return { ok: false as const, error: message };
  }
}

export async function revealCodeAction(orderId: string, codeId: string) {
  try {
    const revealed = mockDb.revealCode(orderId, codeId);
    revalidatePath(`/orders/${orderId}`);
    return { ok: true as const, revealed };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to reveal code";
    return { ok: false as const, error: message };
  }
}

export async function sendOrderMessageAction(
  orderId: string,
  message: string,
  senderRole: "customer" | "admin" = "customer",
) {
  try {
    const trimmed = message.trim();
    if (!trimmed) {
      return { ok: false as const, error: "Message cannot be empty" };
    }
    const newMessage = mockDb.addOrderMessage(orderId, trimmed, senderRole);
    revalidatePath(`/orders/${orderId}`);
    revalidatePath(`/admin/orders/${orderId}`);
    return { ok: true as const, message: newMessage };
  } catch (err: unknown) {
    const errorMsg =
      err instanceof Error ? err.message : "Failed to send message";
    return { ok: false as const, error: errorMsg };
  }
}

