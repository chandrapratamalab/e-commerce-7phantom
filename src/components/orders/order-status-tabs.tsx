"use client";

import { useState } from "react";
import { Package } from "lucide-react";
import { OrdersMobileList } from "@/components/orders/orders-mobile-list";
import { OrdersTable } from "@/components/orders/orders-table";
import type { Order } from "@/lib/data/types";
import { cn } from "cn";

interface OrderStatusTabsProps {
  orders: Order[];
}

type TabType = "all" | "pending" | "completed" | "expired";

export function OrderStatusTabs({ orders }: OrderStatusTabsProps) {
  const [activeTab, setActiveTab] = useState<TabType>("all");

  const counts = {
    all: orders.length,
    pending: orders.filter(
      (o) =>
        o.status === "pending_payment" ||
        o.status === "fulfilling" ||
        o.status === "on_hold",
    ).length,
    completed: orders.filter(
      (o) => o.status === "fulfilled" || o.status === "paid",
    ).length,
    expired: orders.filter(
      (o) => o.status === "expired" || o.status === "cancelled",
    ).length,
  };

  const filtered = orders.filter((o) => {
    if (activeTab === "all") return true;
    if (activeTab === "pending") {
      return (
        o.status === "pending_payment" ||
        o.status === "fulfilling" ||
        o.status === "on_hold"
      );
    }
    if (activeTab === "completed") {
      return o.status === "fulfilled" || o.status === "paid";
    }
    if (activeTab === "expired") {
      return o.status === "expired" || o.status === "cancelled";
    }
    return true;
  });

  const tabs = [
    { id: "all" as const, label: "All Orders", count: counts.all },
    { id: "pending" as const, label: "Pending", count: counts.pending },
    { id: "completed" as const, label: "Completed", count: counts.completed },
    { id: "expired" as const, label: "Expired / Cancelled", count: counts.expired },
  ];

  return (
    <div className="space-y-6">
      {/* Tab Buttons */}
      <div className="flex flex-wrap items-center gap-2 border-b border-border/80 pb-3">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-medium transition",
                isActive
                  ? "border border-primary/50 bg-primary/10 text-primary shadow-sm"
                  : "border border-border/60 bg-secondary/40 text-muted-foreground hover:bg-secondary hover:text-foreground",
              )}
            >
              <span>{tab.label}</span>
              <span
                className={cn(
                  "rounded-full px-1.5 py-0.2 font-mono text-[10px] tabular-nums",
                  isActive
                    ? "bg-primary text-primary-foreground font-semibold"
                    : "bg-muted text-muted-foreground",
                )}
              >
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-border bg-card py-16 text-center">
          <div className="flex size-12 items-center justify-center rounded-xl border border-border bg-secondary text-muted-foreground">
            <Package className="size-6" />
          </div>
          <h3 className="mt-4 font-heading text-base font-semibold text-foreground">
            No orders in this view
          </h3>
          <p className="mt-1 max-w-sm text-xs text-muted-foreground">
            {activeTab === "all"
              ? "Everything you purchase or top up will be logged here with instant key access."
              : `No orders currently matching the "${activeTab}" filter.`}
          </p>
        </div>
      ) : (
        <>
          <OrdersTable orders={filtered} />
          <OrdersMobileList orders={filtered} />
        </>
      )}
    </div>
  );
}
