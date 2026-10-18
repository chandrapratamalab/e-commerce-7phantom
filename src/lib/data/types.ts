export type ProductType = "goods" | "service";
export type DeliveryMethod = "auto" | "manual";

export interface Category {
  id: string;
  slug: string;
  name: string;
  sortOrder: number;
  productCount: number;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  description: string;
  categoryId: string;
  productType: ProductType;
  priceUsd: number;
  isActive: boolean;
  deliveryMethod: DeliveryMethod;
  mediaUrls: string[];
  showStock: boolean;
  stockAvailable: number | null;
  featured?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ProductWithCategory extends Product {
  category: Category;
}

export interface FeeConfig {
  feeTopupPercent: number;
  feeDirectPercent: number;
  invoiceExpiryMinutes: number;
  topupMinUsd: number;
  topupMaxUsd: number;
  amlHoldEnabled: boolean;
}

export interface DemoAccount {
  id: string;
  displayName: string;
  email: string;
  role: "customer" | "admin";
  walletBalanceUsd: number;
}
