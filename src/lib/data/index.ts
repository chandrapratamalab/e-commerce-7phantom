import { cacheLife, cacheTag } from "next/cache";
import {
  CATEGORIES,
  DEMO_ACCOUNT,
  FEATURED_SLUGS,
  FEE_CONFIG,
  PRODUCTS,
} from "./mock/fixtures";
import type {
  Category,
  DemoAccount,
  FeeConfig,
  Product,
  ProductWithCategory,
} from "./types";

export async function getCategories(): Promise<Category[]> {
  "use cache";
  cacheLife("max");
  cacheTag("categories");

  return CATEGORIES.map((category) => ({ ...category }));
}

export async function getProducts(): Promise<Product[]> {
  "use cache";
  cacheLife("max");
  cacheTag("products");

  return PRODUCTS.filter((product) => product.isActive).map((product) => ({
    ...product,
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
    PRODUCTS.find((product) => product.slug === slug),
  )
    .filter((product): product is Product => Boolean(product))
    .map((product) => ({
      ...product,
      category: categoriesById.get(product.categoryId)!,
    }));
}

export async function getFeeConfig(): Promise<FeeConfig> {
  "use cache";
  cacheLife("max");
  cacheTag("settings");

  return { ...FEE_CONFIG };
}

export async function getDemoAccount(): Promise<DemoAccount> {
  "use cache";
  cacheLife("max");
  cacheTag("account");

  return { ...DEMO_ACCOUNT };
}
