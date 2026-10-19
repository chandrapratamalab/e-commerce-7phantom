export type ProductType = "goods" | "service";
export type DeliveryMethod = "auto" | "manual";
export type PaymentMethod = "crypto" | "wallet_balance";
export type OrderPurpose = "purchase" | "wallet_topup";
export type OrderStatus =
  | "pending_payment"
  | "paid"
  | "fulfilling"
  | "fulfilled"
  | "expired"
  | "cancelled"
  | "on_hold";
export type PaymentStatus =
  | "created"
  | "waiting"
  | "confirming"
  | "confirmed"
  | "finished"
  | "partially_paid"
  | "expired"
  | "failed"
  | "hold";
export type TransactionType =
  | "topup"
  | "purchase"
  | "refund"
  | "overpayment_credit"
  | "adjustment";
export type CouponType = "percent" | "fixed";
export type UserRole = "customer" | "admin";

export interface Profile {
  id: string;
  email: string;
  displayName: string;
  avatarUrl?: string;
  discordId?: string;
  discordUsername?: string;
  emailVerified?: boolean;
  emailConnectedAt?: string;
  passwordUpdatedAt?: string;
  role: UserRole;
  createdAt: string;
}

export interface Category {
  id: string;
  slug: string;
  name: string;
  description?: string;
  icon?: string;
  sortOrder: number;
  productCount: number;
  isActive?: boolean;
}

export interface SubCategory {
  id: string;
  slug: string;
  name: string;
  categoryId: string; // Parent main category
  categoryName?: string;
  publisher?: string;
  description?: string;
  sortOrder: number;
  productCount: number;
  isActive: boolean;
}

export type ProductCategoryType =
  | "items"
  | "account"
  | "boosting"
  | "topup"
  | "currency"
  | "gift_card";

export interface ProductCategoryDef {
  id: string;
  slug: ProductCategoryType | string;
  name: string;
  description: string;
  defaultDeliveryMethod: DeliveryMethod;
  defaultProductType: ProductType;
  productCount: number;
  isActive: boolean;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  description: string;
  categoryId: string;
  category?: Category;
  subCategoryId?: string;
  subCategory?: SubCategory;
  productCategoryType?: ProductCategoryType | string;
  gameName?: string;
  productType: ProductType;
  priceUsd: number;
  isActive: boolean;
  deliveryMethod: DeliveryMethod;
  mediaUrls: string[];
  showStock: boolean;
  stockAvailable: number | null; // null for service
  featured?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ProductWithCategory extends Product {
  category: Category;
  subCategory?: SubCategory;
}

export type CatalogSort = "popular" | "price_asc" | "price_desc" | "newest";

export interface CatalogQuery {
  q?: string;
  category?: string;
  sort: CatalogSort;
  minPrice?: number;
  maxPrice?: number;
  page: number;
}

export interface CatalogResult {
  products: ProductWithCategory[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  categories: Category[];
}

export interface Coupon {
  id: string;
  code: string;
  discountType: CouponType;
  discountValue: number;
  minSubtotal: number;
  usageLimit: number | null;
  usedCount: number;
  startsAt: string;
  expiresAt: string;
  isActive: boolean;
}

export type CouponValidation =
  | { ok: true; code: string; discount: number }
  | { ok: false; error: string };

export interface FeeConfig {
  feeTopupPercent: number; // default 3
  feeDirectPercent: number; // default 5
  invoiceExpiryMinutes: number; // default 20
  topupMinUsd: number; // default 1
  topupMaxUsd: number; // default 5000
  amlHoldEnabled: boolean; // default true
}

export interface DeliveredCode {
  id: string;
  masked: string; // e.g. ****-****-A1B2
  revealed?: string; // shown after reveal
  deliveredAt?: string;
}

export interface PaymentEvent {
  id: string;
  paymentId: string;
  eventStatus: PaymentStatus;
  verified: boolean;
  payload: Record<string, unknown>;
  createdAt: string;
}

export interface AmlResult {
  riskScore: number;
  riskLevel: "low" | "medium" | "high";
  flags: string[];
}

export interface Payment {
  id: string;
  orderId: string;
  provider: "nowpayments";
  invoiceId: string;
  payCurrency: string;
  payNetwork: string;
  payAddress: string;
  priceAmountUsd: number;
  expectedAmount: number;
  actuallyAmount?: number;
  status: PaymentStatus;
  amlChecked: boolean;
  amlResult?: AmlResult;
  txid?: string;
  expiresAt: string;
  paidAt?: string;
  events: PaymentEvent[];
}

export interface Order {
  id: string;
  orderNumber: string;
  userId: string;
  purpose: OrderPurpose;
  productId?: string;
  product?: Product;
  quantity: number;
  unitPriceUsd: number;
  couponId?: string;
  couponCode?: string;
  discountAmount: number;
  subtotal: number;
  feePercent: number;
  feeAmount: number;
  totalUsd: number;
  paymentMethod: PaymentMethod;
  status: OrderStatus;
  deliveryMethod: DeliveryMethod;
  fulfillmentNote?: string;
  fulfilledAt?: string;
  expiresAt?: string;
  createdAt: string;
  payment?: Payment;
  codes?: DeliveredCode[];
  messages?: OrderMessage[];
}

export interface OrderMessage {
  id: string;
  orderId: string;
  senderId: string;
  senderName: string;
  senderRole: "customer" | "admin" | "system";
  message: string;
  createdAt: string;
}

export interface WalletTransaction {
  id: string;
  userId: string;
  orderId?: string;
  type: TransactionType;
  amount: number; // positive = credit, negative = debit
  feeAmount: number;
  balanceAfter: number;
  note?: string;
  createdAt: string;
}

export interface StockBatch {
  id: string;
  productId: string;
  filename: string;
  totalCount: number;
  importedBy: string;
  createdAt: string;
}

export interface StockItem {
  id: string;
  productId: string;
  batchId: string;
  masked: string;
  secret: string;
  status: "available" | "reserved" | "delivered";
  orderId?: string;
  deliveredAt?: string;
}

export interface AuditLog {
  id: string;
  actorId: string;
  actorEmail: string;
  action: string;
  entity: string;
  entityId: string;
  changes: Record<string, { before: unknown; after: unknown }>;
  createdAt: string;
}

export interface AdminStats {
  revenue30dUsd: number;
  orders30dCount: number;
  walletGmvSharePercent: number;
  pendingFulfillmentCount: number;
  amlHoldsCount: number;
  lowStockCount: number;
  paymentIssuesCount: number;
  topProducts: {
    slug: string;
    name: string;
    category: string;
    unitsSold: number;
    revenueUsd: number;
  }[];
}

export interface DemoAccount {
  id: string;
  displayName: string;
  email: string;
  role: UserRole;
  walletBalanceUsd: number;
}
