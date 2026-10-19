import Link from "next/link";
import { ArrowUpRight, Package, Wallet } from "lucide-react";
import { OrderStatusBadge } from "@/components/orders/order-status-badge";
import { formatUsd } from "@/lib/format";
import type { Order } from "@/lib/data/types";

interface OrdersMobileListProps {
  orders: Order[];
}

export function OrdersMobileList({ orders }: OrdersMobileListProps) {
  return (
    <div className="space-y-3 lg:hidden">
      {orders.map((order) => {
        const dateStr = new Date(order.createdAt).toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
        });
        const isTopup = order.purpose === "wallet_topup";
        const isWallet = order.paymentMethod === "wallet_balance";

        return (
          <Link
            key={order.id}
            href={`/orders/${order.id}`}
            className="block rounded-xl border border-border bg-card p-4 transition hover:border-primary/50"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-xs font-semibold text-foreground">
                {order.orderNumber}
              </span>
              <OrderStatusBadge status={order.status} />
            </div>

            <div className="mt-2.5 flex items-center gap-2">
              {isTopup ? (
                <Wallet className="size-4 shrink-0 text-info" />
              ) : (
                <Package className="size-4 shrink-0 text-muted-foreground" />
              )}
              <p className="truncate text-xs font-medium text-foreground">
                {isTopup
                  ? "Wallet Balance Top-up"
                  : order.product?.name ?? "Digital Gaming Item"}
              </p>
            </div>

            <div className="mt-3 flex items-center justify-between border-t border-border/50 pt-2 text-xs">
              <span className="font-mono text-[11px] text-muted-foreground">
                {dateStr} · {isWallet ? "Wallet" : "Crypto"}
              </span>
              <div className="flex items-center gap-1 font-mono font-bold tabular-nums text-foreground">
                <span>{formatUsd(order.totalUsd)}</span>
                <ArrowUpRight className="size-3 text-muted-foreground" />
              </div>
            </div>
          </Link>
        );
      })}
    </div>
  );
}
