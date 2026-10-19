"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Package, Search, Wallet } from "lucide-react";
import { OrderStatusBadge } from "@/components/orders/order-status-badge";
import { Input } from "@/components/ui/input";
import { formatUsd } from "@/lib/format";
import type { Order } from "@/lib/data/types";
import { cn } from "cn";

interface AdminOrderTableProps {
  orders: Order[];
}

export function AdminOrderTable({ orders }: AdminOrderTableProps) {
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [purposeFilter, setPurposeFilter] = useState<string>("all");
  const [search, setSearch] = useState("");

  const counts = {
    all: orders.length,
    pending: orders.filter((o) => o.status === "pending_payment").length,
    fulfilling: orders.filter((o) => o.status === "fulfilling").length,
    on_hold: orders.filter((o) => o.status === "on_hold").length,
    fulfilled: orders.filter((o) => o.status === "fulfilled").length,
    expired: orders.filter(
      (o) => o.status === "expired" || o.status === "cancelled",
    ).length,
  };

  const filtered = orders.filter((o) => {
    if (statusFilter === "pending" && o.status !== "pending_payment") return false;
    if (statusFilter === "fulfilling" && o.status !== "fulfilling") return false;
    if (statusFilter === "on_hold" && o.status !== "on_hold") return false;
    if (statusFilter === "fulfilled" && o.status !== "fulfilled") return false;
    if (
      statusFilter === "expired" &&
      o.status !== "expired" &&
      o.status !== "cancelled"
    )
      return false;

    if (purposeFilter !== "all" && o.purpose !== purposeFilter) return false;

    if (search) {
      const q = search.toLowerCase().trim();
      const match =
        o.orderNumber.toLowerCase().includes(q) ||
        o.userId.toLowerCase().includes(q) ||
        (o.product?.name ?? "").toLowerCase().includes(q);
      if (!match) return false;
    }

    return true;
  });

  const tabs = [
    { id: "all", label: "All Orders", count: counts.all },
    { id: "on_hold", label: "Under Review (AML)", count: counts.on_hold, alert: true },
    { id: "fulfilling", label: "Preparing Delivery", count: counts.fulfilling },
    { id: "pending", label: "Awaiting Payment", count: counts.pending },
    { id: "fulfilled", label: "Delivered", count: counts.fulfilled },
    { id: "expired", label: "Expired", count: counts.expired },
  ];

  return (
    <div className="space-y-4">
      {/* Status Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-border/80 pb-3">
        {tabs.map((tab) => {
          const isActive = statusFilter === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStatusFilter(tab.id)}
              className={cn(
                "flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-medium transition",
                isActive
                  ? "border border-primary/50 bg-primary/10 text-primary font-semibold shadow-sm"
                  : "border border-border/60 bg-secondary/40 text-muted-foreground hover:bg-secondary hover:text-foreground",
                tab.alert && tab.count > 0 && !isActive && "border-danger/40 text-danger",
              )}
            >
              <span>{tab.label}</span>
              <span
                className={cn(
                  "rounded-full px-1.5 py-0.2 font-mono text-[10px] tabular-nums",
                  isActive
                    ? "bg-primary text-primary-foreground font-semibold"
                    : tab.alert && tab.count > 0
                      ? "bg-danger text-danger-foreground font-bold"
                      : "bg-muted text-muted-foreground",
                )}
              >
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search order #, user, or product..."
            className="h-9 rounded-xl border-border bg-secondary/50 pl-9 text-xs focus-visible:border-primary"
          />
        </div>

        <div className="flex items-center gap-2">
          <select
            value={purposeFilter}
            onChange={(e) => setPurposeFilter(e.target.value)}
            className="h-9 rounded-xl border border-border bg-secondary/60 px-3 text-xs text-foreground outline-none"
          >
            <option value="all">All Purposes</option>
            <option value="purchase">Product Purchase</option>
            <option value="wallet_topup">Wallet Top-up</option>
          </select>
        </div>
      </div>

      {/* Orders Table */}
      <div className="overflow-x-auto rounded-2xl border border-border bg-card">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-border/80 bg-secondary/30 text-[11px] font-semibold uppercase tracking-[0.1em] text-muted-foreground">
            <tr>
              <th scope="col" className="py-3.5 pl-6 pr-4">
                Order Number
              </th>
              <th scope="col" className="py-3.5 px-4">
                Buyer
              </th>
              <th scope="col" className="py-3.5 px-4">
                Type / Item
              </th>
              <th scope="col" className="py-3.5 px-4">
                Method
              </th>
              <th scope="col" className="py-3.5 px-4">
                Status
              </th>
              <th scope="col" className="py-3.5 px-4 text-right">
                Total USD
              </th>
              <th scope="col" className="py-3.5 pl-4 pr-6 text-right">
                Action
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/40">
            {filtered.map((order) => {
              const isTopup = order.purpose === "wallet_topup";
              const isWallet = order.paymentMethod === "wallet_balance";

              return (
                <tr
                  key={order.id}
                  className="group transition hover:bg-secondary/40"
                >
                  <td className="py-3.5 pl-6 pr-4">
                    <Link
                      href={`/admin/orders/${order.id}`}
                      className="font-mono font-bold text-foreground hover:text-primary block"
                    >
                      {order.orderNumber}
                    </Link>
                    <span className="font-mono text-[10px] text-muted-foreground">
                      {new Date(order.createdAt).toLocaleDateString()}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 font-mono text-muted-foreground">
                    {order.userId}
                  </td>
                  <td className="py-3.5 px-4 max-w-xs truncate text-foreground font-medium">
                    {isTopup ? (
                      <span className="flex items-center gap-1.5 text-info">
                        <Wallet className="size-3.5" />
                        Wallet Top-up
                      </span>
                    ) : (
                      <span className="flex items-center gap-1.5">
                        <Package className="size-3.5 text-muted-foreground" />
                        {order.product?.name ?? "Digital Goods"}
                      </span>
                    )}
                  </td>
                  <td className="py-3.5 px-4 text-muted-foreground">
                    {isWallet ? "Wallet" : "Crypto"}
                  </td>
                  <td className="py-3.5 px-4">
                    <OrderStatusBadge status={order.status} />
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono font-semibold tabular-nums text-foreground">
                    {formatUsd(order.totalUsd)}
                  </td>
                  <td className="py-3.5 pl-4 pr-6 text-right">
                    <Link
                      href={`/admin/orders/${order.id}`}
                      className="inline-flex items-center gap-1 rounded-lg border border-border bg-secondary/80 px-2.5 py-1 text-xs font-semibold text-primary hover:bg-primary/10"
                    >
                      Manage
                      <ArrowUpRight className="size-3" />
                    </Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
