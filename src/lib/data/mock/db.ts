import {
  ADMIN_STATS,
  AUDIT_LOGS,
  CATEGORIES,
  COUPONS,
  FEE_CONFIG,
  MOCK_CRYPTO_ADDRESS,
  ORDERS,
  PAYMENTS,
  PRODUCTS,
  PROFILES,
  STOCK_BATCHES,
  STOCK_ITEMS,
  SUBCATEGORIES,
  PRODUCT_CATEGORY_DEFS,
  WALLET_TRANSACTIONS,
  ORDER_MESSAGES,
} from "./fixtures";
import {
  calcDirectTotal,
  calcTopupTotal,
  fromCents,
  toCents,
  walletCheckoutTotal,
} from "@/lib/fees";
import { SUPPORTED_CRYPTO_CURRENCIES } from "@/lib/constants";
import type {
  AdminStats,
  AuditLog,
  Category,
  Coupon,
  DeliveredCode,
  FeeConfig,
  Order,
  OrderMessage,
  OrderPurpose,
  OrderStatus,
  Payment,
  PaymentStatus,
  Product,
  ProductCategoryDef,
  Profile,
  StockBatch,
  StockItem,
  SubCategory,
  WalletTransaction,
} from "../types";

// In-memory persistent state (persists across requests during server runtime)
class MockDatabase {
  products: Product[] = [];
  orders: Order[] = [];
  payments: Payment[] = [];
  walletTransactions: WalletTransaction[] = [];
  coupons: Coupon[] = [];
  stockBatches: StockBatch[] = [];
  stockItems: StockItem[] = [];
  auditLogs: AuditLog[] = [];
  profiles: Profile[] = [];
  orderMessages: OrderMessage[] = [];
  feeConfig: FeeConfig = { ...FEE_CONFIG };
  categories: Category[] = [];
  subCategories: SubCategory[] = [];
  productCategoryDefs: ProductCategoryDef[] = [];

  constructor() {
    this.reset();
  }

  reset() {
    this.products = JSON.parse(JSON.stringify(PRODUCTS));
    this.orders = JSON.parse(JSON.stringify(ORDERS));
    this.payments = JSON.parse(JSON.stringify(PAYMENTS));
    this.walletTransactions = JSON.parse(JSON.stringify(WALLET_TRANSACTIONS));
    this.coupons = JSON.parse(JSON.stringify(COUPONS));
    this.stockBatches = JSON.parse(JSON.stringify(STOCK_BATCHES));
    this.stockItems = JSON.parse(JSON.stringify(STOCK_ITEMS));
    this.auditLogs = JSON.parse(JSON.stringify(AUDIT_LOGS));
    this.profiles = JSON.parse(JSON.stringify(PROFILES));
    this.orderMessages = JSON.parse(JSON.stringify(ORDER_MESSAGES));
    this.feeConfig = { ...FEE_CONFIG };
    this.categories = JSON.parse(JSON.stringify(CATEGORIES));
    this.subCategories = JSON.parse(JSON.stringify(SUBCATEGORIES));
    this.productCategoryDefs = JSON.parse(JSON.stringify(PRODUCT_CATEGORY_DEFS));
  }

  // --- Wallet & Ledger ---
  recalculateWallet(userId = "usr_customer") {
    const userTxs = this.walletTransactions
      .filter((tx) => tx.userId === userId)
      .sort((a, b) => a.createdAt.localeCompare(b.createdAt));

    let running = 0;
    for (const tx of userTxs) {
      running = fromCents(toCents(running) + toCents(tx.amount));
      tx.balanceAfter = running;
    }
  }

  getWallet(userId = "usr_customer") {
    const transactions = this.walletTransactions
      .filter((tx) => tx.userId === userId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

    // Current balance is either from the latest transaction balanceAfter or sum
    const balanceUsd =
      transactions.length > 0 ? transactions[0].balanceAfter : 0;

    return {
      balanceUsd,
      transactions,
    };
  }

  // --- Orders ---
  getOrders(
    userId = "usr_customer",
    statusFilter?: OrderStatus | "all",
  ): Order[] {
    let list = this.orders.filter((ord) => ord.userId === userId);
    if (statusFilter && statusFilter !== "all") {
      list = list.filter((ord) => ord.status === statusFilter);
    }

    return list
      .map((ord) => this.hydrateOrder(ord))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  getOrder(idOrNumber: string): Order | null {
    const clean = idOrNumber.trim();
    const order = this.orders.find(
      (ord) => ord.id === clean || ord.orderNumber === clean,
    );
    if (!order) return null;
    return this.hydrateOrder(order);
  }

  hydrateOrder(order: Order): Order {
    const product = order.productId
      ? this.products.find((p) => p.id === order.productId)
      : undefined;
    const payment = this.payments.find((p) => p.orderId === order.id);
    const messages = this.orderMessages
      .filter((m) => m.orderId === order.id)
      .sort((a, b) => a.createdAt.localeCompare(b.createdAt));

    return {
      ...order,
      product: product
        ? {
            ...product,
            category: CATEGORIES.find((c) => c.id === product.categoryId),
          }
        : undefined,
      payment,
      messages,
    };
  }

  addOrderMessage(
    orderId: string,
    message: string,
    senderRole: "customer" | "admin" = "customer",
    senderName?: string,
    senderId?: string,
  ): OrderMessage {
    const order = this.orders.find((o) => o.id === orderId);
    if (!order) throw new Error("Order not found");

    const nowIso = new Date().toISOString();
    const newMessage: OrderMessage = {
      id: `msg_${Date.now()}`,
      orderId: order.id,
      senderId:
        senderId || (senderRole === "admin" ? "usr_admin" : order.userId),
      senderName:
        senderName ||
        (senderRole === "admin"
          ? "7PHANTOM Dispatch"
          : order.userId === "usr_customer"
            ? "Alex Rivera"
            : "Customer"),
      senderRole,
      message: message.trim(),
      createdAt: nowIso,
    };

    this.orderMessages.push(newMessage);
    return newMessage;
  }

  // --- Create Purchase Order ---
  createPurchaseOrder(draft: {
    productId: string;
    quantity: number;
    paymentMethod: "crypto" | "wallet_balance";
    couponCode?: string;
    userId?: string;
    currencyId?: string;
  }): Order {
    const userId = draft.userId || "usr_customer";
    const product = this.products.find((p) => p.id === draft.productId);
    if (!product) throw new Error("Product not found");

    const qty = Math.max(1, draft.quantity);
    const subtotal = fromCents(toCents(product.priceUsd) * qty);

    let discountAmount = 0;
    let couponId: string | undefined;
    if (draft.couponCode) {
      const cpn = this.coupons.find(
        (c) => c.code === draft.couponCode?.toUpperCase() && c.isActive,
      );
      if (cpn) {
        couponId = cpn.id;
        const rawDiscount =
          cpn.discountType === "percent"
            ? Math.round(subtotal * (cpn.discountValue / 100))
            : cpn.discountValue;
        discountAmount = Math.min(subtotal, Math.max(0, rawDiscount));
        cpn.usedCount += 1;
      }
    }

    const discountedSubtotal = Math.max(0, subtotal - discountAmount);
    const isWallet = draft.paymentMethod === "wallet_balance";
    const feePercent = isWallet ? 0 : this.feeConfig.feeDirectPercent;
    const directCalc = calcDirectTotal(
      discountedSubtotal,
      this.feeConfig.feeDirectPercent,
    );
    const feeAmount = isWallet ? 0 : directCalc.feeAmount;
    const totalUsd = isWallet
      ? walletCheckoutTotal(discountedSubtotal)
      : directCalc.total;

    const orderNumber = `ORD-${new Date().toISOString().slice(0, 10).replace(/-/g, "")}-${String(
      this.orders.length + 1,
    ).padStart(4, "0")}`;
    const orderId = `ord_${Date.now()}`;
    const nowIso = new Date().toISOString();
    const expiryIso = new Date(
      Date.now() + this.feeConfig.invoiceExpiryMinutes * 60 * 1000,
    ).toISOString();

    let orderStatus: OrderStatus = isWallet ? "paid" : "pending_payment";
    let codes: DeliveredCode[] | undefined;

    if (isWallet) {
      // Check wallet balance
      const currentWallet = this.getWallet(userId);
      if (currentWallet.balanceUsd < totalUsd) {
        throw new Error("Insufficient wallet balance");
      }

      const balanceAfter = fromCents(
        toCents(currentWallet.balanceUsd) - toCents(totalUsd),
      );
      this.walletTransactions.unshift({
        id: `tx_${Date.now()}`,
        userId,
        orderId,
        type: "purchase",
        amount: -totalUsd,
        feeAmount: 0,
        balanceAfter,
        note: `${product.name} ×${qty} checkout`,
        createdAt: nowIso,
      });
      this.recalculateWallet(userId);

      if (product.deliveryMethod === "auto") {
        orderStatus = "fulfilled";
        codes = Array.from({ length: qty }).map((_, i) => ({
          id: `code_${Date.now()}_${i}`,
          masked: "****-****-NEW" + (i + 1),
          revealed: `KEY-${product.slug.toUpperCase().slice(0, 8)}-${Math.random()
            .toString(36)
            .substring(2, 8)
            .toUpperCase()}`,
          deliveredAt: nowIso,
        }));
      } else {
        orderStatus = "fulfilling";
      }

      if (product.stockAvailable !== null) {
        product.stockAvailable = Math.max(0, product.stockAvailable - qty);
      }
    }

    const newOrder: Order = {
      id: orderId,
      orderNumber,
      userId,
      purpose: "purchase",
      productId: product.id,
      quantity: qty,
      unitPriceUsd: product.priceUsd,
      couponId,
      couponCode: draft.couponCode?.toUpperCase(),
      discountAmount,
      subtotal,
      feePercent,
      feeAmount,
      totalUsd,
      paymentMethod: draft.paymentMethod,
      status: orderStatus,
      deliveryMethod: product.deliveryMethod,
      expiresAt: isWallet ? undefined : expiryIso,
      createdAt: nowIso,
      codes,
    };

    this.orders.unshift(newOrder);

    // If crypto, create a Payment invoice
    if (!isWallet) {
      const coin =
        (draft.currencyId &&
          SUPPORTED_CRYPTO_CURRENCIES.find((c) => c.id === draft.currencyId)) ||
        SUPPORTED_CRYPTO_CURRENCIES[0];

      const cryptoAmount = Number(
        (totalUsd / coin.rateUsd).toFixed(coin.decimals),
      );

      const payment: Payment = {
        id: `pay_${Date.now()}`,
        orderId,
        provider: "nowpayments",
        invoiceId: `inv_np_${Date.now()}`,
        payCurrency: coin.asset,
        payNetwork: coin.network,
        payAddress: coin.address,
        priceAmountUsd: totalUsd,
        expectedAmount: cryptoAmount,
        status: "waiting",
        amlChecked: false,
        expiresAt: expiryIso,
        events: [
          {
            id: `evt_${Date.now()}`,
            paymentId: `pay_${Date.now()}`,
            eventStatus: "waiting",
            verified: true,
            payload: {
              status: "waiting",
              address: coin.address,
              amount: totalUsd,
              cryptoAmount,
              currency: coin.asset,
              network: coin.network,
            },
            createdAt: nowIso,
          },
        ],
      };
      this.payments.unshift(payment);
    }

    this.orderMessages.push({
      id: `msg_${Date.now()}_init`,
      orderId,
      senderId: "system",
      senderName: "System",
      senderRole: "system",
      message: `Order #${orderNumber} registered for ${product.name} (Qty: ${qty}). Need assistance, activation support, or special instructions? Send a message below.`,
      createdAt: nowIso,
    });

    return this.hydrateOrder(newOrder);
  }

  // --- Create Topup Order ---
  createTopupOrder(
    amountUsd: number,
    userId = "usr_customer",
    currencyId?: string,
  ): Order {
    if (
      amountUsd < this.feeConfig.topupMinUsd ||
      amountUsd > this.feeConfig.topupMaxUsd
    ) {
      throw new Error(
        `Top-up amount must be between $${this.feeConfig.topupMinUsd} and $${this.feeConfig.topupMaxUsd}`,
      );
    }

    const topupQuote = calcTopupTotal(
      amountUsd,
      this.feeConfig.feeTopupPercent,
    );
    const orderNumber = `ORD-${new Date().toISOString().slice(0, 10).replace(/-/g, "")}-${String(
      this.orders.length + 1,
    ).padStart(4, "0")}`;
    const orderId = `ord_topup_${Date.now()}`;
    const nowIso = new Date().toISOString();
    const expiryIso = new Date(
      Date.now() + this.feeConfig.invoiceExpiryMinutes * 60 * 1000,
    ).toISOString();

    const order: Order = {
      id: orderId,
      orderNumber,
      userId,
      purpose: "wallet_topup",
      quantity: 1,
      unitPriceUsd: amountUsd,
      discountAmount: 0,
      subtotal: amountUsd,
      feePercent: this.feeConfig.feeTopupPercent,
      feeAmount: topupQuote.feeAmount,
      totalUsd: topupQuote.total,
      paymentMethod: "crypto",
      status: "pending_payment",
      deliveryMethod: "auto",
      expiresAt: expiryIso,
      createdAt: nowIso,
    };

    this.orders.unshift(order);

    const coin =
      (currencyId &&
        SUPPORTED_CRYPTO_CURRENCIES.find((c) => c.id === currencyId)) ||
      SUPPORTED_CRYPTO_CURRENCIES[0];

    const cryptoAmount = Number(
      (topupQuote.total / coin.rateUsd).toFixed(coin.decimals),
    );

    const payment: Payment = {
      id: `pay_topup_${Date.now()}`,
      orderId,
      provider: "nowpayments",
      invoiceId: `inv_topup_${Date.now()}`,
      payCurrency: coin.asset,
      payNetwork: coin.network,
      payAddress: coin.address,
      priceAmountUsd: topupQuote.total,
      expectedAmount: cryptoAmount,
      status: "waiting",
      amlChecked: false,
      expiresAt: expiryIso,
      events: [
        {
          id: `evt_topup_${Date.now()}`,
          paymentId: `pay_topup_${Date.now()}`,
          eventStatus: "waiting",
          verified: true,
          payload: {
            amount: topupQuote.total,
            cryptoAmount,
            credited: amountUsd,
            currency: coin.asset,
            network: coin.network,
          },
          createdAt: nowIso,
        },
      ],
    };

    this.payments.unshift(payment);

    this.orderMessages.push({
      id: `msg_${Date.now()}_init`,
      orderId,
      senderId: "system",
      senderName: "System",
      senderRole: "system",
      message: `Top-up order #${orderNumber} registered for $${amountUsd.toFixed(2)}. Your vault balance will update immediately once payment settles.`,
      createdAt: nowIso,
    });

    return this.hydrateOrder(order);
  }

  // --- Payment simulation & Demo Controls ---
  setPaymentStatus(
    orderId: string,
    status: PaymentStatus,
    customActuallyAmount?: number,
  ): Order {
    const order = this.orders.find((o) => o.id === orderId);
    if (!order) throw new Error("Order not found");

    let payment = this.payments.find((p) => p.orderId === orderId);
    if (!payment) {
      payment = {
        id: `pay_${Date.now()}`,
        orderId,
        provider: "nowpayments",
        invoiceId: `inv_${Date.now()}`,
        payCurrency: "USDT",
        payNetwork: "TRC20",
        payAddress: MOCK_CRYPTO_ADDRESS,
        priceAmountUsd: order.totalUsd,
        expectedAmount: order.totalUsd,
        status,
        amlChecked: false,
        expiresAt: new Date(Date.now() + 1200000).toISOString(),
        events: [],
      };
      this.payments.unshift(payment);
    }

    payment.status = status;
    const nowIso = new Date().toISOString();

    payment.events.push({
      id: `evt_${Date.now()}`,
      paymentId: payment.id,
      eventStatus: status,
      verified: true,
      payload: { changed_via: "demo_controls", status, customActuallyAmount },
      createdAt: nowIso,
    });

    // Clean up any previous test transactions for this order if re-simulating
    this.walletTransactions = this.walletTransactions.filter(
      (tx) => tx.orderId !== order.id,
    );

    const invoiceUsd = payment.priceAmountUsd || order.totalUsd;
    const coin =
      SUPPORTED_CRYPTO_CURRENCIES.find((c) => c.asset === payment.payCurrency) ||
      SUPPORTED_CRYPTO_CURRENCIES[0];

    if (status === "finished" || status === "confirmed") {
      payment.paidAt = nowIso;
      const paidUsd =
        customActuallyAmount !== undefined
          ? customActuallyAmount
          : invoiceUsd;

      const paidCrypto = Number(
        (paidUsd / coin.rateUsd).toFixed(coin.decimals),
      );
      payment.actuallyAmount =
        coin.asset === "USDT" || coin.asset === "USDC" ? paidUsd : paidCrypto;

      const isOverpaid = paidUsd > invoiceUsd;
      const overpayDiff = isOverpaid
        ? fromCents(toCents(paidUsd) - toCents(invoiceUsd))
        : 0;

      if (order.purpose === "wallet_topup") {
        order.status = "fulfilled";
        order.fulfilledAt = nowIso;

        // Credit the wallet with the top-up subtotal
        this.walletTransactions.unshift({
          id: `tx_${Date.now()}_topup`,
          userId: order.userId,
          orderId: order.id,
          type: "topup",
          amount: order.subtotal,
          feeAmount: order.feeAmount,
          balanceAfter: 0,
          note: `Wallet top-up (credited $${order.subtotal.toFixed(2)})`,
          createdAt: nowIso,
        });

        // If customer overpaid, credit the excess difference as overpayment_credit
        if (isOverpaid && overpayDiff > 0) {
          this.walletTransactions.unshift({
            id: `tx_${Date.now()}_overpay`,
            userId: order.userId,
            orderId: order.id,
            type: "overpayment_credit",
            amount: overpayDiff,
            feeAmount: 0,
            balanceAfter: 0,
            note: `Overpayment credit for top-up #${order.orderNumber} (paid $${paidUsd.toFixed(2)} for $${invoiceUsd.toFixed(2)} invoice)`,
            createdAt: new Date(Date.now() + 50).toISOString(),
          });
        }
      } else {
        // Direct purchase order
        const product = this.products.find((p) => p.id === order.productId);
        if (product && product.deliveryMethod === "auto") {
          order.status = "fulfilled";
          order.fulfilledAt = nowIso;
          if (!order.codes || order.codes.length === 0) {
            order.codes = Array.from({ length: order.quantity }).map(
              (_, i) => ({
                id: `code_${Date.now()}_${i}`,
                masked: "****-****-AUTO" + (i + 1),
                revealed: `KEY-${product.slug.toUpperCase().slice(0, 8)}-${Math.random()
                  .toString(36)
                  .substring(2, 8)
                  .toUpperCase()}`,
                deliveredAt: nowIso,
              }),
            );
          }
        } else {
          order.status = "fulfilling";
        }

        if (product && product.stockAvailable !== null) {
          product.stockAvailable = Math.max(
            0,
            product.stockAvailable - order.quantity,
          );
        }

        // Handle Overpayment on direct purchase: credit the excess difference to customer wallet
        if (isOverpaid && overpayDiff > 0) {
          this.walletTransactions.unshift({
            id: `tx_${Date.now()}_overpay`,
            userId: order.userId,
            orderId: order.id,
            type: "overpayment_credit",
            amount: overpayDiff,
            feeAmount: 0,
            balanceAfter: 0,
            note: `Overpayment credit for order #${order.orderNumber} (paid $${paidUsd.toFixed(2)} for $${invoiceUsd.toFixed(2)} invoice)`,
            createdAt: new Date(Date.now() + 50).toISOString(),
          });
        }
      }

      this.recalculateWallet(order.userId);
    } else if (status === "hold") {
      order.status = "on_hold";
      payment.amlChecked = true;
      payment.amlResult = {
        riskScore: 88,
        riskLevel: "high",
        flags: ["sanctioned_mixer_proximity", "unverified_high_speed"],
      };
      this.recalculateWallet(order.userId);
    } else if (status === "expired") {
      order.status = "expired";
      const actuallyCrypto = payment.actuallyAmount ?? 0;
      const actuallyUsd =
        coin.asset === "USDT" || coin.asset === "USDC"
          ? actuallyCrypto
          : fromCents(Math.round(actuallyCrypto * coin.rateUsd * 100));

      if (actuallyUsd > 0) {
        this.walletTransactions.unshift({
          id: `tx_${Date.now()}_refund`,
          userId: order.userId,
          orderId: order.id,
          type: "refund",
          amount: actuallyUsd,
          feeAmount: 0,
          balanceAfter: 0,
          note: `Partial payment refund for expired invoice #${order.orderNumber}`,
          createdAt: nowIso,
        });
        payment.actuallyAmount = 0;
      }
      this.recalculateWallet(order.userId);
    } else if (status === "confirming") {
      order.status = "pending_payment";
      this.recalculateWallet(order.userId);
    } else if (status === "partially_paid") {
      order.status = "pending_payment";
      const paidUsd =
        customActuallyAmount !== undefined
          ? customActuallyAmount
          : fromCents(Math.round(toCents(invoiceUsd) / 2));
      const paidCrypto = Number(
        (paidUsd / coin.rateUsd).toFixed(coin.decimals),
      );
      payment.actuallyAmount =
        coin.asset === "USDT" || coin.asset === "USDC" ? paidUsd : paidCrypto;
      this.recalculateWallet(order.userId);
    } else if (status === "waiting") {
      order.status = "pending_payment";
      payment.actuallyAmount = 0;
      this.recalculateWallet(order.userId);
    }

    return this.hydrateOrder(order);
  }

  revealCode(orderId: string, codeId: string): string {
    const order = this.orders.find((o) => o.id === orderId);
    if (!order) throw new Error("Order not found");

    const code = order.codes?.find((c) => c.id === codeId);
    if (!code) throw new Error("Code not found");

    if (!code.revealed) {
      code.revealed = `PHANTOM-KEY-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
    }

    return code.revealed;
  }

  // --- Admin Methods ---
  adminListOrders(filters?: {
    status?: OrderStatus | "all";
    purpose?: OrderPurpose | "all";
    q?: string;
  }): Order[] {
    let list = [...this.orders];
    if (filters?.status && filters.status !== "all") {
      list = list.filter((o) => o.status === filters.status);
    }
    if (filters?.purpose && filters.purpose !== "all") {
      list = list.filter((o) => o.purpose === filters.purpose);
    }
    if (filters?.q) {
      const q = filters.q.toLowerCase().trim();
      list = list.filter(
        (o) =>
          o.orderNumber.toLowerCase().includes(q) ||
          o.userId.toLowerCase().includes(q) ||
          o.couponCode?.toLowerCase().includes(q),
      );
    }

    return list
      .map((o) => this.hydrateOrder(o))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  adminFulfillOrder(orderId: string, note?: string): Order {
    const order = this.orders.find((o) => o.id === orderId);
    if (!order) throw new Error("Order not found");

    const beforeStatus = order.status;
    order.status = "fulfilled";
    order.fulfillmentNote = note || "Delivered manually by operations team.";
    order.fulfilledAt = new Date().toISOString();

    this.auditLogs.unshift({
      id: `aud_${Date.now()}`,
      actorId: "usr_admin",
      actorEmail: "admin@7phantom.gg",
      action: "order.fulfill",
      entity: order.orderNumber,
      entityId: order.id,
      changes: {
        status: { before: beforeStatus, after: "fulfilled" },
        fulfillmentNote: { before: null, after: order.fulfillmentNote },
      },
      createdAt: new Date().toISOString(),
    });

    return this.hydrateOrder(order);
  }

  adminReviewHold(
    orderId: string,
    action: "approve" | "reject",
    creditWallet = true,
  ): Order {
    const order = this.orders.find((o) => o.id === orderId);
    if (!order) throw new Error("Order not found");

    const beforeStatus = order.status;
    const nowIso = new Date().toISOString();

    if (action === "approve") {
      order.status = "fulfilling";
      const payment = this.payments.find((p) => p.orderId === orderId);
      if (payment) payment.status = "confirmed";
    } else {
      order.status = "cancelled";
      const payment = this.payments.find((p) => p.orderId === orderId);
      if (payment) {
        payment.status = creditWallet ? "failed" : "hold";
      }

      if (creditWallet) {
        // Refund amount to user wallet (only for benign/disputed orders)
        const currentWallet = this.getWallet(order.userId);
        const balanceAfter = fromCents(
          toCents(currentWallet.balanceUsd) + toCents(order.totalUsd),
        );
        this.walletTransactions.unshift({
          id: `tx_${Date.now()}`,
          userId: order.userId,
          orderId: order.id,
          type: "refund",
          amount: order.totalUsd,
          feeAmount: 0,
          balanceAfter,
          note: `Refund for AML-rejected order (${order.orderNumber})`,
          createdAt: nowIso,
        });
      } else {
        // Quarantine funds: No wallet credit given to prevent laundering dirty crypto
        order.fulfillmentNote =
          "AML Risk Quarantine: Transaction flagged for high risk mixer/sanctions proximity. Funds frozen under compliance hold; zero wallet balance credited.";
      }
    }

    this.auditLogs.unshift({
      id: `aud_${Date.now()}`,
      actorId: "usr_admin",
      actorEmail: "admin@7phantom.gg",
      action:
        action === "approve"
          ? "aml.approve"
          : creditWallet
            ? "aml.reject_refunded"
            : "aml.quarantine_frozen",
      entity: order.orderNumber,
      entityId: order.id,
      changes: {
        status: { before: beforeStatus, after: order.status },
        creditWallet: { before: null, after: creditWallet },
      },
      createdAt: nowIso,
    });

    return this.hydrateOrder(order);
  }

  adminCreditWallet(
    userId: string,
    orderId: string,
    amount: number,
    reason: string,
  ): WalletTransaction {
    const currentWallet = this.getWallet(userId);
    const balanceAfter = fromCents(
      toCents(currentWallet.balanceUsd) + toCents(amount),
    );
    const tx: WalletTransaction = {
      id: `tx_${Date.now()}`,
      userId,
      orderId,
      type: "adjustment",
      amount,
      feeAmount: 0,
      balanceAfter,
      note: reason,
      createdAt: new Date().toISOString(),
    };
    this.walletTransactions.unshift(tx);

    this.auditLogs.unshift({
      id: `aud_${Date.now()}`,
      actorId: "usr_admin",
      actorEmail: "admin@7phantom.gg",
      action: "wallet.adjustment",
      entity: userId,
      entityId: tx.id,
      changes: {
        amount: { before: 0, after: amount },
        reason: { before: null, after: reason },
      },
      createdAt: new Date().toISOString(),
    });

    return tx;
  }

  adminReverifyPayment(paymentId: string): Payment {
    const payment = this.payments.find((p) => p.id === paymentId);
    if (!payment) throw new Error("Payment not found");

    payment.events.push({
      id: `evt_${Date.now()}`,
      paymentId: payment.id,
      eventStatus: payment.status,
      verified: true,
      payload: {
        action: "reverify",
        status: payment.status,
        timestamp: new Date().toISOString(),
      },
      createdAt: new Date().toISOString(),
    });

    return payment;
  }

  adminUpdateProduct(id: string, input: Partial<Product>): Product {
    const product = this.products.find((p) => p.id === id);
    if (!product) throw new Error("Product not found");

    const before = { ...product };
    Object.assign(product, input, { updatedAt: new Date().toISOString() });

    if (
      input.stockAvailable !== undefined &&
      input.stockAvailable !== null &&
      input.stockAvailable > 0
    ) {
      const currentAvailableItems = this.stockItems.filter(
        (i) => i.productId === id && i.status === "available",
      );
      if (currentAvailableItems.length === 0) {
        const batchId = `SB-${String(this.stockBatches.length + 1).padStart(3, "0")}`;
        const batch: StockBatch = {
          id: batchId,
          productId: id,
          filename: "stock-adjustment-allocation.csv",
          totalCount: input.stockAvailable,
          importedBy: "admin@7phantom.gg",
          createdAt: new Date().toISOString(),
        };
        this.stockBatches.unshift(batch);

        for (let i = 0; i < input.stockAvailable; i++) {
          const codeNum = String(i + 1).padStart(3, "0");
          const unitCode = `${product.slug.toUpperCase().slice(0, 8)}-${codeNum}`;
          this.stockItems.unshift({
            id: `stk_${Date.now()}_${i}`,
            productId: id,
            batchId,
            masked: `****-****-${codeNum}`,
            secret:
              product.deliveryMethod === "auto"
                ? `VOUCHER-${unitCode}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`
                : `INVENTORY-ITEM-${unitCode}`,
            status: "available",
          });
        }
      }
    }

    this.auditLogs.unshift({
      id: `aud_${Date.now()}`,
      actorId: "usr_admin",
      actorEmail: "admin@7phantom.gg",
      action: "product.update",
      entity: product.name,
      entityId: product.id,
      changes: {
        product: { before, after: product },
      },
      createdAt: new Date().toISOString(),
    });

    return product;
  }

  adminCreateProduct(
    input: Omit<Product, "id" | "createdAt" | "updatedAt">,
  ): Product {
    const newProduct: Product = {
      ...input,
      id: `prd_${Date.now()}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    this.products.unshift(newProduct);

    if (newProduct.stockAvailable !== null && newProduct.stockAvailable > 0) {
      const batchId = `SB-${String(this.stockBatches.length + 1).padStart(3, "0")}`;
      const batch: StockBatch = {
        id: batchId,
        productId: newProduct.id,
        filename: "initial-stock-allocation.csv",
        totalCount: newProduct.stockAvailable,
        importedBy: "admin@7phantom.gg",
        createdAt: new Date().toISOString(),
      };
      this.stockBatches.unshift(batch);

      for (let i = 0; i < newProduct.stockAvailable; i++) {
        const codeNum = String(i + 1).padStart(3, "0");
        const unitCode = `${newProduct.slug.toUpperCase().slice(0, 8)}-${codeNum}`;
        this.stockItems.unshift({
          id: `stk_${Date.now()}_${i}`,
          productId: newProduct.id,
          batchId,
          masked: `****-****-${codeNum}`,
          secret:
            newProduct.deliveryMethod === "auto"
              ? `VOUCHER-${unitCode}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`
              : `INVENTORY-ITEM-${unitCode}`,
          status: "available",
        });
      }
    }

    this.auditLogs.unshift({
      id: `aud_${Date.now()}`,
      actorId: "usr_admin",
      actorEmail: "admin@7phantom.gg",
      action: "product.create",
      entity: newProduct.name,
      entityId: newProduct.id,
      changes: {
        name: { before: null, after: newProduct.name },
      },
      createdAt: new Date().toISOString(),
    });

    return newProduct;
  }

  adminDeleteProduct(id: string) {
    const product = this.products.find((p) => p.id === id);
    if (!product) throw new Error("Product not found");

    product.isActive = false;
    this.auditLogs.unshift({
      id: `aud_${Date.now()}`,
      actorId: "usr_admin",
      actorEmail: "admin@7phantom.gg",
      action: "product.delete",
      entity: product.name,
      entityId: product.id,
      changes: {
        isActive: { before: true, after: false },
      },
      createdAt: new Date().toISOString(),
    });
  }

  adminImportStock(
    productId: string,
    filename: string,
    codes: string[],
  ): StockBatch {
    const product = this.products.find((p) => p.id === productId);
    if (!product) throw new Error("Product not found");

    const batchId = `SB-${String(this.stockBatches.length + 1).padStart(3, "0")}`;
    const batch: StockBatch = {
      id: batchId,
      productId,
      filename,
      totalCount: codes.length,
      importedBy: "admin@7phantom.gg",
      createdAt: new Date().toISOString(),
    };
    this.stockBatches.unshift(batch);

    codes.forEach((code, i) => {
      const masked = `****-****-${code.slice(-4).toUpperCase()}`;
      this.stockItems.unshift({
        id: `stk_${Date.now()}_${i}`,
        productId,
        batchId,
        masked,
        secret: code,
        status: "available",
      });
    });

    if (product.stockAvailable !== null) {
      product.stockAvailable += codes.length;
    }

    this.auditLogs.unshift({
      id: `aud_${Date.now()}`,
      actorId: "usr_admin",
      actorEmail: "admin@7phantom.gg",
      action: "stock.import",
      entity: `${batchId} (${product.name})`,
      entityId: batchId,
      changes: {
        totalCount: { before: 0, after: codes.length },
      },
      createdAt: new Date().toISOString(),
    });

    return batch;
  }

  adminRevealStockSecret(itemId: string): string {
    const item = this.stockItems.find((i) => i.id === itemId);
    if (!item) throw new Error("Stock item not found");
    return item.secret;
  }

  adminCreateCoupon(
    input: Omit<Coupon, "id" | "usedCount">,
  ): Coupon {
    const coupon: Coupon = {
      ...input,
      id: `cpn_${Date.now()}`,
      usedCount: 0,
    };
    this.coupons.unshift(coupon);

    this.auditLogs.unshift({
      id: `aud_${Date.now()}`,
      actorId: "usr_admin",
      actorEmail: "admin@7phantom.gg",
      action: "coupon.create",
      entity: coupon.code,
      entityId: coupon.id,
      changes: {
        code: { before: null, after: coupon.code },
      },
      createdAt: new Date().toISOString(),
    });

    return coupon;
  }

  adminUpdateCoupon(id: string, input: Partial<Coupon>): Coupon {
    const coupon = this.coupons.find((c) => c.id === id);
    if (!coupon) throw new Error("Coupon not found");

    const before = { ...coupon };
    Object.assign(coupon, input);

    this.auditLogs.unshift({
      id: `aud_${Date.now()}`,
      actorId: "usr_admin",
      actorEmail: "admin@7phantom.gg",
      action: "coupon.update",
      entity: coupon.code,
      entityId: coupon.id,
      changes: {
        coupon: { before, after: coupon },
      },
      createdAt: new Date().toISOString(),
    });

    return coupon;
  }

  adminUpdateSettings(input: Partial<FeeConfig>): FeeConfig {
    const before = { ...this.feeConfig };
    this.feeConfig = { ...this.feeConfig, ...input };

    this.auditLogs.unshift({
      id: `aud_${Date.now()}`,
      actorId: "usr_admin",
      actorEmail: "admin@7phantom.gg",
      action: "settings.update",
      entity: "fee_config",
      entityId: "system_settings",
      changes: {
        config: { before, after: this.feeConfig },
      },
      createdAt: new Date().toISOString(),
    });

    return this.feeConfig;
  }

  adminGetStats(): AdminStats {
    const lowStockCount = this.products.filter(
      (p) =>
        p.isActive &&
        p.productType === "goods" &&
        p.stockAvailable !== null &&
        p.stockAvailable < 15,
    ).length;
    const amlHoldsCount = this.orders.filter(
      (o) => o.status === "on_hold",
    ).length;
    const pendingFulfillmentCount = this.orders.filter(
      (o) => o.status === "fulfilling",
    ).length;
    const paymentIssuesCount = this.payments.filter(
      (p) =>
        p.status === "hold" ||
        p.status === "partially_paid" ||
        p.status === "failed",
    ).length;

    return {
      ...ADMIN_STATS,
      lowStockCount,
      amlHoldsCount,
      pendingFulfillmentCount,
      paymentIssuesCount,
    };
  }

  adminGetPayments(): Payment[] {
    return [...this.payments].sort((a, b) =>
      b.expiresAt.localeCompare(a.expiresAt),
    );
  }

  adminGetAuditLogs(): AuditLog[] {
    return [...this.auditLogs].sort((a, b) =>
      b.createdAt.localeCompare(a.createdAt),
    );
  }

  // --- Category CRUD ---
  adminListCategories(): Category[] {
    return this.categories
      .map((c) => ({
        ...c,
        productCount: this.products.filter(
          (p) => p.isActive && p.categoryId === c.id,
        ).length,
      }))
      .sort((a, b) => a.sortOrder - b.sortOrder);
  }

  adminCreateCategory(input: {
    name: string;
    slug: string;
    description?: string;
    sortOrder?: number;
    isActive?: boolean;
  }): Category {
    const slug = input.slug.trim().toLowerCase();
    if (this.categories.some((c) => c.slug === slug)) {
      throw new Error(`Category with slug "${slug}" already exists`);
    }

    const newCat: Category = {
      id: `cat_${Date.now()}`,
      name: input.name.trim(),
      slug,
      description: input.description?.trim(),
      sortOrder: input.sortOrder ?? this.categories.length + 1,
      productCount: 0,
      isActive: input.isActive ?? true,
    };

    this.categories.push(newCat);
    this.auditLogs.unshift({
      id: `aud_${Date.now()}`,
      actorId: "usr_admin",
      actorEmail: "admin@7phantom.gg",
      action: "category.create",
      entity: newCat.name,
      entityId: newCat.id,
      changes: { name: { before: null, after: newCat.name } },
      createdAt: new Date().toISOString(),
    });

    return newCat;
  }

  adminUpdateCategory(
    id: string,
    input: Partial<{
      name: string;
      slug: string;
      description?: string;
      sortOrder: number;
      isActive: boolean;
    }>,
  ): Category {
    const cat = this.categories.find((c) => c.id === id);
    if (!cat) throw new Error("Category not found");

    if (input.slug && input.slug !== cat.slug) {
      const slug = input.slug.trim().toLowerCase();
      if (this.categories.some((c) => c.slug === slug && c.id !== id)) {
        throw new Error(`Category with slug "${slug}" already exists`);
      }
      cat.slug = slug;
    }

    const before = { ...cat };
    if (input.name !== undefined) cat.name = input.name.trim();
    if (input.description !== undefined)
      cat.description = input.description?.trim();
    if (input.sortOrder !== undefined) cat.sortOrder = input.sortOrder;
    if (input.isActive !== undefined) cat.isActive = input.isActive;

    this.auditLogs.unshift({
      id: `aud_${Date.now()}`,
      actorId: "usr_admin",
      actorEmail: "admin@7phantom.gg",
      action: "category.update",
      entity: cat.name,
      entityId: cat.id,
      changes: { category: { before, after: cat } },
      createdAt: new Date().toISOString(),
    });

    return {
      ...cat,
      productCount: this.products.filter(
        (p) => p.isActive && p.categoryId === cat.id,
      ).length,
    };
  }

  adminDeleteCategory(id: string): void {
    const idx = this.categories.findIndex((c) => c.id === id);
    if (idx === -1) throw new Error("Category not found");

    const cat = this.categories[idx];
    const attachedProducts = this.products.filter(
      (p) => p.categoryId === id && p.isActive,
    );
    if (attachedProducts.length > 0) {
      throw new Error(
        `Cannot delete category with ${attachedProducts.length} active products attached. Please reassign or deactivate those products first.`,
      );
    }

    this.categories.splice(idx, 1);
    this.auditLogs.unshift({
      id: `aud_${Date.now()}`,
      actorId: "usr_admin",
      actorEmail: "admin@7phantom.gg",
      action: "category.delete",
      entity: cat.name,
      entityId: cat.id,
      changes: { deleted: { before: cat.name, after: null } },
      createdAt: new Date().toISOString(),
    });
  }

  // --- Sub-Category (Game / Universe) CRUD ---
  adminListSubCategories(): SubCategory[] {
    return this.subCategories
      .map((sc) => {
        const parentCat = this.categories.find((c) => c.id === sc.categoryId);
        return {
          ...sc,
          categoryName: parentCat?.name ?? sc.categoryName ?? "General",
          productCount: this.products.filter(
            (p) => p.isActive && p.subCategoryId === sc.id,
          ).length,
        };
      })
      .sort((a, b) => a.sortOrder - b.sortOrder);
  }

  adminCreateSubCategory(input: {
    name: string;
    slug: string;
    categoryId: string;
    publisher?: string;
    description?: string;
    sortOrder?: number;
    isActive?: boolean;
  }): SubCategory {
    const slug = input.slug.trim().toLowerCase();
    if (this.subCategories.some((sc) => sc.slug === slug)) {
      throw new Error(`Sub-category with slug "${slug}" already exists`);
    }

    const parentCat = this.categories.find((c) => c.id === input.categoryId);
    const newSubCat: SubCategory = {
      id: `subcat_${Date.now()}`,
      name: input.name.trim(),
      slug,
      categoryId: input.categoryId,
      categoryName: parentCat?.name ?? "General",
      publisher: input.publisher?.trim(),
      description: input.description?.trim(),
      sortOrder: input.sortOrder ?? this.subCategories.length + 1,
      productCount: 0,
      isActive: input.isActive ?? true,
    };

    this.subCategories.push(newSubCat);
    this.auditLogs.unshift({
      id: `aud_${Date.now()}`,
      actorId: "usr_admin",
      actorEmail: "admin@7phantom.gg",
      action: "subcategory.create",
      entity: newSubCat.name,
      entityId: newSubCat.id,
      changes: { name: { before: null, after: newSubCat.name } },
      createdAt: new Date().toISOString(),
    });

    return newSubCat;
  }

  adminUpdateSubCategory(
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
  ): SubCategory {
    const sc = this.subCategories.find((s) => s.id === id);
    if (!sc) throw new Error("Sub-category not found");

    if (input.slug && input.slug !== sc.slug) {
      const slug = input.slug.trim().toLowerCase();
      if (this.subCategories.some((s) => s.slug === slug && s.id !== id)) {
        throw new Error(`Sub-category with slug "${slug}" already exists`);
      }
      sc.slug = slug;
    }

    const before = { ...sc };
    if (input.name !== undefined) sc.name = input.name.trim();
    if (input.categoryId !== undefined) {
      sc.categoryId = input.categoryId;
      const parentCat = this.categories.find((c) => c.id === input.categoryId);
      sc.categoryName = parentCat?.name ?? sc.categoryName;
    }
    if (input.publisher !== undefined) sc.publisher = input.publisher?.trim();
    if (input.description !== undefined)
      sc.description = input.description?.trim();
    if (input.sortOrder !== undefined) sc.sortOrder = input.sortOrder;
    if (input.isActive !== undefined) sc.isActive = input.isActive;

    this.auditLogs.unshift({
      id: `aud_${Date.now()}`,
      actorId: "usr_admin",
      actorEmail: "admin@7phantom.gg",
      action: "subcategory.update",
      entity: sc.name,
      entityId: sc.id,
      changes: { subCategory: { before, after: sc } },
      createdAt: new Date().toISOString(),
    });

    return {
      ...sc,
      productCount: this.products.filter(
        (p) => p.isActive && p.subCategoryId === sc.id,
      ).length,
    };
  }

  adminDeleteSubCategory(id: string): void {
    const idx = this.subCategories.findIndex((s) => s.id === id);
    if (idx === -1) throw new Error("Sub-category not found");

    const sc = this.subCategories[idx];
    const attachedProducts = this.products.filter(
      (p) => p.subCategoryId === id && p.isActive,
    );
    if (attachedProducts.length > 0) {
      throw new Error(
        `Cannot delete sub-category with ${attachedProducts.length} active products attached. Please reassign those products first.`,
      );
    }

    this.subCategories.splice(idx, 1);
    this.auditLogs.unshift({
      id: `aud_${Date.now()}`,
      actorId: "usr_admin",
      actorEmail: "admin@7phantom.gg",
      action: "subcategory.delete",
      entity: sc.name,
      entityId: sc.id,
      changes: { deleted: { before: sc.name, after: null } },
      createdAt: new Date().toISOString(),
    });
  }

  // --- Product Classification (Product Category) CRUD ---
  adminListProductCategoryDefs(): ProductCategoryDef[] {
    return this.productCategoryDefs.map((pcd) => ({
      ...pcd,
      productCount: this.products.filter(
        (p) => p.isActive && p.productCategoryType === pcd.slug,
      ).length,
    }));
  }

  adminCreateProductCategoryDef(input: {
    name: string;
    slug: string;
    description: string;
    defaultDeliveryMethod: "auto" | "manual";
    defaultProductType: "goods" | "service";
    isActive?: boolean;
  }): ProductCategoryDef {
    const slug = input.slug.trim().toLowerCase();
    if (this.productCategoryDefs.some((p) => p.slug === slug)) {
      throw new Error(
        `Product classification with slug "${slug}" already exists`,
      );
    }

    const newDef: ProductCategoryDef = {
      id: `pcat_${Date.now()}`,
      name: input.name.trim(),
      slug,
      description: input.description.trim(),
      defaultDeliveryMethod: input.defaultDeliveryMethod,
      defaultProductType: input.defaultProductType,
      productCount: 0,
      isActive: input.isActive ?? true,
    };

    this.productCategoryDefs.push(newDef);
    this.auditLogs.unshift({
      id: `aud_${Date.now()}`,
      actorId: "usr_admin",
      actorEmail: "admin@7phantom.gg",
      action: "productCategory.create",
      entity: newDef.name,
      entityId: newDef.id,
      changes: { name: { before: null, after: newDef.name } },
      createdAt: new Date().toISOString(),
    });

    return newDef;
  }

  adminUpdateProductCategoryDef(
    id: string,
    input: Partial<{
      name: string;
      slug: string;
      description: string;
      defaultDeliveryMethod: "auto" | "manual";
      defaultProductType: "goods" | "service";
      isActive: boolean;
    }>,
  ): ProductCategoryDef {
    const pcd = this.productCategoryDefs.find((p) => p.id === id);
    if (!pcd) throw new Error("Product classification not found");

    const before = { ...pcd };
    if (input.name !== undefined) pcd.name = input.name.trim();
    if (input.slug !== undefined) pcd.slug = input.slug.trim().toLowerCase();
    if (input.description !== undefined)
      pcd.description = input.description.trim();
    if (input.defaultDeliveryMethod !== undefined)
      pcd.defaultDeliveryMethod = input.defaultDeliveryMethod;
    if (input.defaultProductType !== undefined)
      pcd.defaultProductType = input.defaultProductType;
    if (input.isActive !== undefined) pcd.isActive = input.isActive;

    this.auditLogs.unshift({
      id: `aud_${Date.now()}`,
      actorId: "usr_admin",
      actorEmail: "admin@7phantom.gg",
      action: "productCategory.update",
      entity: pcd.name,
      entityId: pcd.id,
      changes: { definition: { before, after: pcd } },
      createdAt: new Date().toISOString(),
    });

    return pcd;
  }

  adminDeleteProductCategoryDef(id: string): void {
    const idx = this.productCategoryDefs.findIndex((p) => p.id === id);
    if (idx === -1) throw new Error("Product classification not found");

    const pcd = this.productCategoryDefs[idx];
    this.productCategoryDefs.splice(idx, 1);

    this.auditLogs.unshift({
      id: `aud_${Date.now()}`,
      actorId: "usr_admin",
      actorEmail: "admin@7phantom.gg",
      action: "productCategory.delete",
      entity: pcd.name,
      entityId: pcd.id,
      changes: { deleted: { before: pcd.name, after: null } },
      createdAt: new Date().toISOString(),
    });
  }

  updateUserProfile(
    userId: string,
    data: {
      displayName?: string;
      discordUsername?: string;
      email?: string;
      emailVerified?: boolean;
      passwordUpdatedAt?: string;
    },
  ): Profile {
    const profile = this.profiles.find((p) => p.id === userId);
    if (!profile) throw new Error("Profile not found");

    if (data.displayName) profile.displayName = data.displayName;
    if (data.discordUsername !== undefined)
      profile.discordUsername = data.discordUsername;
    if (data.email) {
      profile.email = data.email;
      profile.emailVerified = true;
      profile.emailConnectedAt = new Date().toISOString();
    }
    if (data.passwordUpdatedAt) {
      profile.passwordUpdatedAt = data.passwordUpdatedAt;
    }

    return profile;
  }

  updateUserEmail(userId: string, newEmail: string): Profile {
    const profile = this.profiles.find((p) => p.id === userId);
    if (!profile) throw new Error("Profile not found");

    const beforeEmail = profile.email;
    profile.email = newEmail.toLowerCase().trim();
    profile.emailVerified = true;
    profile.emailConnectedAt = new Date().toISOString();

    this.auditLogs.unshift({
      id: `aud_${Date.now()}`,
      actorId: userId,
      actorEmail: profile.email,
      action: "user.email_update",
      entity: profile.displayName,
      entityId: profile.id,
      changes: {
        email: { before: beforeEmail, after: profile.email },
      },
      createdAt: new Date().toISOString(),
    });

    return profile;
  }

  updateUserPassword(userId: string): Profile {
    const profile = this.profiles.find((p) => p.id === userId);
    if (!profile) throw new Error("Profile not found");

    const nowIso = new Date().toISOString();
    profile.passwordUpdatedAt = nowIso;

    this.auditLogs.unshift({
      id: `aud_${Date.now()}`,
      actorId: userId,
      actorEmail: profile.email,
      action: "user.password_change",
      entity: profile.displayName,
      entityId: profile.id,
      changes: {
        password: { before: "********", after: "********" },
      },
      createdAt: nowIso,
    });

    return profile;
  }
}

// Module-level singleton
const globalForMockDb = globalThis as unknown as { mockDb: MockDatabase };
export const mockDb = globalForMockDb.mockDb ?? new MockDatabase();
if (process.env.NODE_ENV !== "production") globalForMockDb.mockDb = mockDb;
