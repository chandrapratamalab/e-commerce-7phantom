"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { mockDb } from "@/lib/data/mock/db";
import type { Coupon, FeeConfig, Product } from "@/lib/data/types";

export async function adminUpdateProductAction(
  id: string,
  input: Partial<Product>,
) {
  try {
    const product = mockDb.adminUpdateProduct(id, input);
    revalidateTag("products", "max");
    revalidatePath("/admin/products");
    revalidatePath(`/admin/products/${id}`);
    revalidatePath(`/products/${product.slug}`);
    return { ok: true as const, product };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Update failed";
    return { ok: false as const, error: message };
  }
}

export async function adminCreateProductAction(
  input: Omit<Product, "id" | "createdAt" | "updatedAt">,
) {
  try {
    const product = mockDb.adminCreateProduct(input);
    revalidateTag("products", "max");
    revalidatePath("/admin/products");
    return { ok: true as const, product };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Creation failed";
    return { ok: false as const, error: message };
  }
}

export async function adminDeleteProductAction(id: string) {
  try {
    mockDb.adminDeleteProduct(id);
    revalidateTag("products", "max");
    revalidatePath("/admin/products");
    return { ok: true as const };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Delete failed";
    return { ok: false as const, error: message };
  }
}

export async function adminImportStockAction(
  productId: string,
  filename: string,
  codes: string[],
) {
  try {
    const batch = mockDb.adminImportStock(productId, filename, codes);
    revalidateTag("products", "max");
    revalidatePath(`/admin/products/${productId}/stock`);
    return { ok: true as const, batch };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Stock import failed";
    return { ok: false as const, error: message };
  }
}

export async function adminRevealStockSecretAction(itemId: string) {
  try {
    const secret = mockDb.adminRevealStockSecret(itemId);
    return { ok: true as const, secret };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Reveal failed";
    return { ok: false as const, error: message };
  }
}

export async function adminFulfillOrderAction(orderId: string, note?: string) {
  try {
    const order = mockDb.adminFulfillOrder(orderId, note);
    revalidatePath("/admin/orders");
    revalidatePath(`/admin/orders/${orderId}`);
    revalidatePath(`/orders/${orderId}`);
    return { ok: true as const, order };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Fulfillment failed";
    return { ok: false as const, error: message };
  }
}

export async function adminReviewHoldAction(
  orderId: string,
  action: "approve" | "reject",
  creditWallet = true,
) {
  try {
    const order = mockDb.adminReviewHold(orderId, action, creditWallet);
    revalidatePath("/admin/orders");
    revalidatePath(`/admin/orders/${orderId}`);
    revalidatePath(`/orders/${orderId}`);
    revalidatePath("/wallet");
    return { ok: true as const, order };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Review failed";
    return { ok: false as const, error: message };
  }
}

export async function adminCreditWalletAction(
  userId: string,
  orderId: string,
  amount: number,
  reason: string,
) {
  try {
    const tx = mockDb.adminCreditWallet(userId, orderId, amount, reason);
    revalidatePath("/wallet");
    revalidatePath("/admin");
    return { ok: true as const, tx };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Credit failed";
    return { ok: false as const, error: message };
  }
}

export async function adminReverifyPaymentAction(paymentId: string) {
  try {
    const payment = mockDb.adminReverifyPayment(paymentId);
    revalidatePath("/admin/payments");
    return { ok: true as const, payment };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Reverify failed";
    return { ok: false as const, error: message };
  }
}

export async function adminCreateCouponAction(
  input: Omit<Coupon, "id" | "usedCount">,
) {
  try {
    const coupon = mockDb.adminCreateCoupon(input);
    revalidatePath("/admin/coupons");
    return { ok: true as const, coupon };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Coupon creation failed";
    return { ok: false as const, error: message };
  }
}

export async function adminUpdateCouponAction(
  id: string,
  input: Partial<Coupon>,
) {
  try {
    const coupon = mockDb.adminUpdateCoupon(id, input);
    revalidatePath("/admin/coupons");
    return { ok: true as const, coupon };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Coupon update failed";
    return { ok: false as const, error: message };
  }
}

export async function adminUpdateSettingsAction(input: Partial<FeeConfig>) {
  try {
    const settings = mockDb.adminUpdateSettings(input);
    revalidateTag("settings", "max");
    revalidatePath("/admin/settings");
    revalidatePath("/");
    return { ok: true as const, settings };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Settings update failed";
    return { ok: false as const, error: message };
  }
}

export async function adminResetDemoAction() {
  try {
    mockDb.reset();
    revalidateTag("products", "max");
    revalidateTag("categories", "max");
    revalidateTag("settings", "max");
    revalidatePath("/admin");
    revalidatePath("/admin/categories");
    revalidatePath("/products");
    revalidatePath("/orders");
    revalidatePath("/wallet");
    return { ok: true as const };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Reset failed";
    return { ok: false as const, error: message };
  }
}

// --- Category Actions ---
export async function adminCreateCategoryAction(input: {
  name: string;
  slug: string;
  description?: string;
  sortOrder?: number;
  isActive?: boolean;
}) {
  try {
    const category = mockDb.adminCreateCategory(input);
    revalidateTag("categories", "max");
    revalidatePath("/admin/categories");
    revalidatePath("/admin/products");
    revalidatePath("/products");
    return { ok: true as const, category };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Category creation failed";
    return { ok: false as const, error: message };
  }
}

export async function adminUpdateCategoryAction(
  id: string,
  input: Partial<{
    name: string;
    slug: string;
    description?: string;
    sortOrder: number;
    isActive: boolean;
  }>,
) {
  try {
    const category = mockDb.adminUpdateCategory(id, input);
    revalidateTag("categories", "max");
    revalidatePath("/admin/categories");
    revalidatePath("/admin/products");
    revalidatePath("/products");
    return { ok: true as const, category };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Category update failed";
    return { ok: false as const, error: message };
  }
}

export async function adminDeleteCategoryAction(id: string) {
  try {
    mockDb.adminDeleteCategory(id);
    revalidateTag("categories", "max");
    revalidatePath("/admin/categories");
    revalidatePath("/admin/products");
    revalidatePath("/products");
    return { ok: true as const };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Category deletion failed";
    return { ok: false as const, error: message };
  }
}

// --- Sub-Category (Game / Universe) Actions ---
export async function adminCreateSubCategoryAction(input: {
  name: string;
  slug: string;
  categoryId: string;
  publisher?: string;
  description?: string;
  sortOrder?: number;
  isActive?: boolean;
}) {
  try {
    const subCategory = mockDb.adminCreateSubCategory(input);
    revalidateTag("categories", "max");
    revalidatePath("/admin/categories");
    revalidatePath("/admin/products");
    revalidatePath("/products");
    return { ok: true as const, subCategory };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Sub-category creation failed";
    return { ok: false as const, error: message };
  }
}

export async function adminUpdateSubCategoryAction(
  id: string,
  input: Partial<{
    name: string;
    slug: string;
    categoryId: string;
    publisher?: string;
    description?: string;
    sortOrder: number;
    isActive: boolean;
  }>,
) {
  try {
    const subCategory = mockDb.adminUpdateSubCategory(id, input);
    revalidateTag("categories", "max");
    revalidatePath("/admin/categories");
    revalidatePath("/admin/products");
    revalidatePath("/products");
    return { ok: true as const, subCategory };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Sub-category update failed";
    return { ok: false as const, error: message };
  }
}

export async function adminDeleteSubCategoryAction(id: string) {
  try {
    mockDb.adminDeleteSubCategory(id);
    revalidateTag("categories", "max");
    revalidatePath("/admin/categories");
    revalidatePath("/admin/products");
    revalidatePath("/products");
    return { ok: true as const };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Sub-category deletion failed";
    return { ok: false as const, error: message };
  }
}

// --- Product Category Definition Actions ---
export async function adminCreateProductCategoryDefAction(input: {
  name: string;
  slug: string;
  description: string;
  defaultDeliveryMethod: "auto" | "manual";
  defaultProductType: "goods" | "service";
  isActive?: boolean;
}) {
  try {
    const def = mockDb.adminCreateProductCategoryDef(input);
    revalidateTag("categories", "max");
    revalidatePath("/admin/categories");
    revalidatePath("/admin/products");
    return { ok: true as const, def };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Product type creation failed";
    return { ok: false as const, error: message };
  }
}

export async function adminUpdateProductCategoryDefAction(
  id: string,
  input: Partial<{
    name: string;
    slug: string;
    description: string;
    defaultDeliveryMethod: "auto" | "manual";
    defaultProductType: "goods" | "service";
    isActive: boolean;
  }>,
) {
  try {
    const def = mockDb.adminUpdateProductCategoryDef(id, input);
    revalidateTag("categories", "max");
    revalidatePath("/admin/categories");
    revalidatePath("/admin/products");
    return { ok: true as const, def };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Product type update failed";
    return { ok: false as const, error: message };
  }
}

export async function adminDeleteProductCategoryDefAction(id: string) {
  try {
    mockDb.adminDeleteProductCategoryDef(id);
    revalidateTag("categories", "max");
    revalidatePath("/admin/categories");
    revalidatePath("/admin/products");
    return { ok: true as const };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Product type deletion failed";
    return { ok: false as const, error: message };
  }
}
