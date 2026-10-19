import { cacheLife, cacheTag } from "next/cache";
import { mockDb } from "./mock/db";
import {
  CATEGORIES,
  DEMO_ACCOUNT,
  FEATURED_SLUGS,
  SALES_COUNTS,
} from "./mock/fixtures";
import { applyCoupon } from "../fees";
import { formatUsd } from "../format";
import type {
  AdminStats,
  AuditLog,
  CatalogQuery,
  CatalogResult,
  Category,
  Coupon,
  CouponValidation,
  DemoAccount,
  FeeConfig,
  Order,
  OrderPurpose,
  OrderStatus,
  Payment,
  Product,
  ProductCategoryDef,
  ProductWithCategory,
  Profile,
  StockBatch,
  StockItem,
  SubCategory,
} from "./types";

export async function getCategories(): Promise<Category[]> {
  "use cache";
  cacheLife("max");
  cacheTag("categories");
  cacheTag("products");

  return mockDb.categories
    .filter((category) => category.isActive !== false)
    .map((category) => ({
      ...category,
      productCount: mockDb.products.filter(
        (product) => product.isActive && product.categoryId === category.id,
      ).length,
    }))
    .sort((a, b) => a.sortOrder - b.sortOrder);
}

export async function getSubCategories(): Promise<SubCategory[]> {
  "use cache";
  cacheLife("max");
  cacheTag("categories");
  cacheTag("products");

  return mockDb.subCategories
    .filter((sc) => sc.isActive)
    .map((sc) => {
      const parent = mockDb.categories.find((c) => c.id === sc.categoryId);
      return {
        ...sc,
        categoryName: parent?.name ?? "General",
        productCount: mockDb.products.filter(
          (p) => p.isActive && p.subCategoryId === sc.id,
        ).length,
      };
    })
    .sort((a, b) => a.sortOrder - b.sortOrder);
}

export async function getProductCategoryDefs(): Promise<ProductCategoryDef[]> {
  "use cache";
  cacheLife("max");
  cacheTag("categories");
  cacheTag("products");

  return mockDb.productCategoryDefs
    .filter((p) => p.isActive)
    .map((p) => ({
      ...p,
      productCount: mockDb.products.filter(
        (prod) => prod.isActive && prod.productCategoryType === p.slug,
      ).length,
    }));
}

export async function getAllCategoriesAdmin(): Promise<Category[]> {
  return mockDb.adminListCategories();
}

export async function getAllSubCategoriesAdmin(): Promise<SubCategory[]> {
  return mockDb.adminListSubCategories();
}

export async function getAllProductCategoryDefsAdmin(): Promise<ProductCategoryDef[]> {
  return mockDb.adminListProductCategoryDefs();
}

export async function getProducts(): Promise<Product[]> {
  "use cache";
  cacheLife("max");
  cacheTag("products");

  return mockDb.products
    .filter((product) => product.isActive)
    .map((product) => ({ ...product }));
}

export async function getAllProductsAdmin(): Promise<ProductWithCategory[]> {
  const categoriesById = new Map(
    mockDb.categories.map((category) => [category.id, category]),
  );
  const subCategoriesById = new Map(
    mockDb.subCategories.map((subCategory) => [subCategory.id, subCategory]),
  );

  return mockDb.products.map((product) => ({
    ...product,
    category: categoriesById.get(product.categoryId) || {
      id: product.categoryId,
      slug: "general",
      name: "General",
      sortOrder: 99,
      productCount: 0,
    },
    subCategory: product.subCategoryId
      ? subCategoriesById.get(product.subCategoryId)
      : undefined,
  }));
}

export async function getFeaturedProducts(): Promise<ProductWithCategory[]> {
  "use cache";
  cacheLife("max");
  cacheTag("products");

  const categoriesById = new Map(
    CATEGORIES.map((category) => [category.id, category]),
  );

  return FEATURED_SLUGS.map((slug) =>
    mockDb.products.find((product) => product.slug === slug),
  )
    .filter((product): product is Product => Boolean(product))
    .map((product) => ({
      ...product,
      category: categoriesById.get(product.categoryId)!,
    }));
}

const CATALOG_PAGE_SIZE = 12;

export async function getCatalog(query: CatalogQuery): Promise<CatalogResult> {
  "use cache";
  cacheLife("max");
  cacheTag("products");

  const active = mockDb.products.filter((product) => product.isActive);
  const categoriesById = new Map(
    CATEGORIES.map((category) => [category.id, category]),
  );
  const selectedCategory = query.category
    ? CATEGORIES.find((category) => category.slug === query.category)
    : undefined;
  const search = query.q?.trim().toLowerCase();

  const filteredByQuery = active.filter((product) => {
    if (search) {
      const category = categoriesById.get(product.categoryId);
      const haystack = `${product.name} ${product.description} ${
        category?.name ?? ""
      }`.toLowerCase();
      if (!haystack.includes(search)) return false;
    }

    if (query.minPrice != null && product.priceUsd < query.minPrice) {
      return false;
    }
    if (query.maxPrice != null && product.priceUsd > query.maxPrice) {
      return false;
    }

    return true;
  });

  const filtered = selectedCategory
    ? filteredByQuery.filter(
        (product) => product.categoryId === selectedCategory.id,
      )
    : filteredByQuery;

  const sorted = [...filtered].sort((a, b) => {
    switch (query.sort) {
      case "price_asc":
        return a.priceUsd - b.priceUsd;
      case "price_desc":
        return b.priceUsd - a.priceUsd;
      case "newest":
        return b.updatedAt.localeCompare(a.updatedAt);
      default:
        return (
          (SALES_COUNTS[b.slug] ?? 0) - (SALES_COUNTS[a.slug] ?? 0) ||
          a.name.localeCompare(b.name)
        );
    }
  });

  const total = sorted.length;
  const totalPages = Math.max(1, Math.ceil(total / CATALOG_PAGE_SIZE));
  const page = Math.min(Math.max(1, query.page), totalPages);
  const start = (page - 1) * CATALOG_PAGE_SIZE;

  const products = sorted
    .slice(start, start + CATALOG_PAGE_SIZE)
    .map((product) => ({
      ...product,
      category: categoriesById.get(product.categoryId)!,
    }));

  const categories = mockDb.categories
    .filter((category) => category.isActive !== false)
    .map((category) => ({
      ...category,
      productCount: filteredByQuery.filter(
        (product) => product.categoryId === category.id,
      ).length,
    }))
    .sort((a, b) => a.sortOrder - b.sortOrder);

  return {
    products,
    total,
    page,
    pageSize: CATALOG_PAGE_SIZE,
    totalPages,
    categories,
  };
}

export async function getProduct(
  slug: string,
): Promise<ProductWithCategory | null> {
  "use cache";
  cacheLife("max");
  cacheTag("products");

  const product = mockDb.products.find(
    (item) => item.slug === slug && item.isActive,
  );
  if (!product) return null;

  const category =
    mockDb.categories.find((item) => item.id === product.categoryId) ??
    CATEGORIES.find((item) => item.id === product.categoryId);
  if (!category) return null;

  const subCategory = product.subCategoryId
    ? mockDb.subCategories.find((item) => item.id === product.subCategoryId)
    : undefined;

  return { ...product, category, subCategory };
}

export async function getProductById(
  id: string,
): Promise<ProductWithCategory | null> {
  const product = mockDb.products.find((item) => item.id === id);
  if (!product) return null;

  const category =
    mockDb.categories.find((item) => item.id === product.categoryId) ??
    CATEGORIES.find((item) => item.id === product.categoryId);
  if (!category) return null;

  const subCategory = product.subCategoryId
    ? mockDb.subCategories.find((item) => item.id === product.subCategoryId)
    : undefined;

  return { ...product, category, subCategory };
}

export async function getRelatedProducts(
  categoryId: string,
  excludeSlug: string,
  limit = 4,
): Promise<ProductWithCategory[]> {
  "use cache";
  cacheLife("max");
  cacheTag("products");

  const categoriesById = new Map(
    CATEGORIES.map((category) => [category.id, category]),
  );
  const active = mockDb.products.filter(
    (product) => product.isActive && product.slug !== excludeSlug,
  );
  const sameCategory = active.filter(
    (product) => product.categoryId === categoryId,
  );
  const elsewhere = active.filter(
    (product) => product.categoryId !== categoryId,
  );

  return [...sameCategory, ...elsewhere]
    .slice(0, limit)
    .map((product) => ({
      ...product,
      category: categoriesById.get(product.categoryId)!,
    }));
}

export async function validateCoupon(
  code: string,
  subtotalUsd: number,
): Promise<CouponValidation> {
  const normalized = code.trim().toUpperCase();
  if (!normalized) {
    return { ok: false, error: "Enter a coupon code." };
  }

  const coupon = mockDb.coupons.find((item) => item.code === normalized);
  if (!coupon) {
    return { ok: false, error: "That code doesn't exist." };
  }

  const now = Date.now();
  if (!coupon.isActive) {
    return { ok: false, error: "This code isn't active." };
  }
  if (
    new Date(coupon.startsAt).getTime() > now ||
    new Date(coupon.expiresAt).getTime() < now
  ) {
    return { ok: false, error: "This code has expired." };
  }
  if (coupon.usageLimit !== null && coupon.usedCount >= coupon.usageLimit) {
    return { ok: false, error: "This code has been used up." };
  }
  if (subtotalUsd < coupon.minSubtotal) {
    return {
      ok: false,
      error: `Minimum subtotal is ${formatUsd(coupon.minSubtotal)}.`,
    };
  }

  const quote = applyCoupon(subtotalUsd, coupon);
  return {
    ok: true,
    code: coupon.code,
    discount: quote.discount,
  };
}

export async function getFeeConfig(): Promise<FeeConfig> {
  return { ...mockDb.feeConfig };
}

export async function getDemoAccount(): Promise<DemoAccount> {
  const wallet = mockDb.getWallet("usr_customer");
  return {
    ...DEMO_ACCOUNT,
    walletBalanceUsd: wallet.balanceUsd,
  };
}

// Wallet & Ledger
export async function getWallet(userId = "usr_customer") {
  return mockDb.getWallet(userId);
}

// Orders
export async function getOrders(
  userId = "usr_customer",
  statusFilter?: OrderStatus | "all",
): Promise<Order[]> {
  return mockDb.getOrders(userId, statusFilter);
}

export async function getOrder(idOrNumber: string): Promise<Order | null> {
  return mockDb.getOrder(idOrNumber);
}

export async function getPendingTopup(
  userId = "usr_customer",
): Promise<Order | null> {
  const pending = mockDb.orders.find(
    (o) =>
      o.userId === userId &&
      o.purpose === "wallet_topup" &&
      o.status === "pending_payment",
  );
  return pending ? mockDb.hydrateOrder(pending) : null;
}

// Admin
export async function adminListOrders(filters?: {
  status?: OrderStatus | "all";
  purpose?: OrderPurpose | "all";
  q?: string;
}): Promise<Order[]> {
  return mockDb.adminListOrders(filters);
}

export async function adminGetStats(): Promise<AdminStats> {
  return mockDb.adminGetStats();
}

export async function adminGetPayments(): Promise<Payment[]> {
  return mockDb.adminGetPayments();
}

export async function adminGetAuditLogs(): Promise<AuditLog[]> {
  return mockDb.adminGetAuditLogs();
}

export async function adminGetCoupons(): Promise<Coupon[]> {
  return [...mockDb.coupons];
}

export async function adminGetStock(productId: string): Promise<{
  batches: StockBatch[];
  items: StockItem[];
}> {
  return {
    batches: mockDb.stockBatches.filter((b) => b.productId === productId),
    items: mockDb.stockItems.filter((i) => i.productId === productId),
  };
}

export async function getProfile(
  userId = "usr_customer",
): Promise<Profile | null> {
  return mockDb.profiles.find((p) => p.id === userId) ?? null;
}
