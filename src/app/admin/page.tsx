import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  Clock,
  DollarSign,
  Plus,
  Receipt,
  Settings,
  ShieldAlert,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { OrderStatusBadge } from "@/components/orders/order-status-badge";
import { buttonVariants } from "@/components/ui/button";
import { adminGetStats, adminListOrders } from "@/lib/data";
import { formatUsd } from "@/lib/format";

export default async function AdminDashboardPage() {
  const [stats, orders] = await Promise.all([
    adminGetStats(),
    adminListOrders(),
  ]);

  const recentOrders = orders.slice(0, 6);

  return (
    <div className="space-y-8">
      {/* Page Title & Quick Actions */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.16em] text-info">
            Overview & Operations
          </p>
          <h1 className="mt-1 font-heading text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Operations Dashboard
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/admin/products/new"
            className={buttonVariants({
              size: "sm",
              className: "h-9 gap-1.5 rounded-xl px-3.5 text-xs font-semibold",
            })}
          >
            <Plus className="size-3.5" />
            New Product
          </Link>
          <Link
            href="/admin/settings"
            className={buttonVariants({
              variant: "outline",
              size: "sm",
              className: "h-9 gap-1.5 rounded-xl px-3 text-xs text-muted-foreground hover:text-foreground",
            })}
          >
            <Settings className="size-3.5" />
            Fee Rules
          </Link>
        </div>
      </div>

      {/* 4 KPI Stat Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {/* Revenue 30d */}
        <div className="rounded-2xl border border-border bg-card p-5">
          <div className="flex items-center justify-between text-muted-foreground">
            <span className="text-xs font-semibold uppercase tracking-[0.1em]">
              Revenue (30d)
            </span>
            <span className="flex size-7 items-center justify-center rounded-lg border border-border bg-secondary text-primary">
              <DollarSign className="size-4" />
            </span>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="font-mono text-2xl font-bold tabular-nums text-foreground">
              {formatUsd(stats.revenue30dUsd)}
            </span>
            <span className="flex items-center text-xs font-medium text-success">
              <TrendingUp className="mr-0.5 size-3" />
              +14.8%
            </span>
          </div>
          <p className="mt-1 text-[11px] text-muted-foreground">
            Crypto settlements & top-up volume
          </p>
        </div>

        {/* Orders 30d */}
        <div className="rounded-2xl border border-border bg-card p-5">
          <div className="flex items-center justify-between text-muted-foreground">
            <span className="text-xs font-semibold uppercase tracking-[0.1em]">
              Orders (30d)
            </span>
            <span className="flex size-7 items-center justify-center rounded-lg border border-border bg-secondary text-info">
              <Receipt className="size-4" />
            </span>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="font-mono text-2xl font-bold tabular-nums text-foreground">
              {stats.orders30dCount}
            </span>
            <span className="text-xs text-muted-foreground">invoices</span>
          </div>
          <p className="mt-1 text-[11px] text-muted-foreground">
            Average order value: $58.31
          </p>
        </div>

        {/* Wallet GMV Share */}
        <div className="rounded-2xl border border-primary/30 bg-primary/5 p-5">
          <div className="flex items-center justify-between text-primary">
            <span className="text-xs font-semibold uppercase tracking-[0.1em]">
              Wallet GMV Share
            </span>
            <span className="flex size-7 items-center justify-center rounded-lg border border-primary/40 bg-primary/20 text-primary">
              <Wallet className="size-4" />
            </span>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="font-mono text-2xl font-bold tabular-nums text-foreground">
              {stats.walletGmvSharePercent}%
            </span>
            <span className="text-xs font-medium text-primary">
              Dominant Path
            </span>
          </div>
          <p className="mt-1 text-[11px] text-muted-foreground">
            Buyers saving 2% via vault balance
          </p>
        </div>

        {/* Pending Fulfillment */}
        <div className="rounded-2xl border border-border bg-card p-5">
          <div className="flex items-center justify-between text-muted-foreground">
            <span className="text-xs font-semibold uppercase tracking-[0.1em]">
              Pending Fulfillment
            </span>
            <span className="flex size-7 items-center justify-center rounded-lg border border-border bg-secondary text-warning">
              <Clock className="size-4" />
            </span>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="font-mono text-2xl font-bold tabular-nums text-foreground">
              {stats.pendingFulfillmentCount}
            </span>
            <span className="text-xs text-warning">action required</span>
          </div>
          <p className="mt-1 text-[11px] text-muted-foreground">
            Manual rank boost & custom deliveries
          </p>
        </div>
      </div>

      {/* 3 Alert Cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        {/* AML Hold Alert */}
        <Link
          href="/admin/orders"
          className="group flex items-start gap-3 rounded-2xl border border-danger/40 bg-danger/5 p-4 transition hover:bg-danger/10"
        >
          <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-danger/20 text-danger">
            <ShieldAlert className="size-5" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between">
              <p className="font-heading text-sm font-semibold text-danger">
                {stats.amlHoldsCount} AML Review Holds
              </p>
              <ArrowRight className="size-3.5 text-danger opacity-60 transition group-hover:translate-x-0.5 group-hover:opacity-100" />
            </div>
            <p className="mt-0.5 text-xs text-muted-foreground">
              High risk mixer flags requiring compliance sign-off.
            </p>
          </div>
        </Link>

        {/* Low Stock Alert */}
        <Link
          href="/admin/products"
          className="group flex items-start gap-3 rounded-2xl border border-warning/40 bg-warning/5 p-4 transition hover:bg-warning/10"
        >
          <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-warning/20 text-warning">
            <AlertTriangle className="size-5" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between">
              <p className="font-heading text-sm font-semibold text-warning">
                {stats.lowStockCount} Low Stock Drops
              </p>
              <ArrowRight className="size-3.5 text-warning opacity-60 transition group-hover:translate-x-0.5 group-hover:opacity-100" />
            </div>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Batches running below 15 units of auto stock.
            </p>
          </div>
        </Link>

        {/* Payment Issues */}
        <Link
          href="/admin/payments"
          className="group flex items-start gap-3 rounded-2xl border border-info/40 bg-info/5 p-4 transition hover:bg-info/10"
        >
          <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-info/20 text-info">
            <Receipt className="size-5" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between">
              <p className="font-heading text-sm font-semibold text-info">
                {stats.paymentIssuesCount} Payment Issues
              </p>
              <ArrowRight className="size-3.5 text-info opacity-60 transition group-hover:translate-x-0.5 group-hover:opacity-100" />
            </div>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Partially paid or unconfirmed network invoices.
            </p>
          </div>
        </Link>
      </div>

      {/* Main Grid: Recent Orders (2/3) + Top Products (1/3) */}
      <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        {/* Recent Orders */}
        <div className="rounded-2xl border border-border bg-card p-5 sm:p-6">
          <div className="flex items-center justify-between border-b border-border/80 pb-4">
            <div>
              <h2 className="font-heading text-base font-semibold text-foreground">
                Recent Orders
              </h2>
              <p className="text-xs text-muted-foreground">
                Live stream of buyer checkouts and wallet top-ups.
              </p>
            </div>
            <Link
              href="/admin/orders"
              className="text-xs font-semibold text-primary hover:underline"
            >
              View all ({orders.length})
            </Link>
          </div>

          <div className="mt-4 divide-y divide-border/40">
            {recentOrders.map((order) => (
              <div
                key={order.id}
                className="flex items-center justify-between py-3 text-xs"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <Link
                      href={`/admin/orders/${order.id}`}
                      className="font-mono font-semibold text-foreground hover:text-primary"
                    >
                      {order.orderNumber}
                    </Link>
                    <OrderStatusBadge status={order.status} className="text-[10px] py-0 px-2" />
                  </div>
                  <p className="mt-0.5 truncate text-muted-foreground">
                    {order.purpose === "wallet_topup"
                      ? "Wallet Top-up"
                      : order.product?.name ?? "Digital Goods"}{" "}
                    · {order.userId}
                  </p>
                </div>

                <div className="ml-4 text-right">
                  <span className="font-mono font-semibold tabular-nums text-foreground">
                    {formatUsd(order.totalUsd)}
                  </span>
                  <p className="text-[10px] text-muted-foreground">
                    {order.paymentMethod === "wallet_balance" ? "Wallet" : "Crypto"}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Top Products */}
        <div className="rounded-2xl border border-border bg-card p-5 sm:p-6">
          <div className="flex items-center justify-between border-b border-border/80 pb-4">
            <div>
              <h2 className="font-heading text-base font-semibold text-foreground">
                Top Performing Drops
              </h2>
              <p className="text-xs text-muted-foreground">
                Ranked by 30-day sales volume.
              </p>
            </div>
            <Link
              href="/admin/products"
              className="text-xs font-semibold text-primary hover:underline"
            >
              Catalog
            </Link>
          </div>

          <div className="mt-4 space-y-3.5">
            {stats.topProducts.map((prod, idx) => (
              <div
                key={prod.slug}
                className="flex items-center justify-between rounded-xl border border-border/60 bg-secondary/30 p-3"
              >
                <div className="flex items-center gap-3">
                  <span className="flex size-6 items-center justify-center rounded-lg bg-secondary font-mono text-xs font-bold text-muted-foreground">
                    #{idx + 1}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-foreground">
                      {prod.name}
                    </p>
                    <p className="text-[11px] text-muted-foreground">
                      {prod.unitsSold} units sold
                    </p>
                  </div>
                </div>

                <div className="text-right">
                  <span className="font-mono text-xs font-bold text-foreground tabular-nums">
                    {formatUsd(prod.revenueUsd)}
                  </span>
                  <p className="text-[10px] text-success">Verified</p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 rounded-xl border border-border/80 bg-secondary/50 p-4">
            <h4 className="font-heading text-xs font-semibold text-foreground">
              Inventory Restock Prompt
            </h4>
            <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">
              Import a new batch of 100+ serial codes to maintain zero-latency
              auto allocation.
            </p>
            <Link
              href="/admin/products/prd_valorant_vp/stock"
              className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
            >
              Open Stock Batch Uploader
              <ArrowUpRight className="size-3" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
