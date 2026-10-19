import Link from "next/link";
import { ArrowUpRight, Package, Wallet } from "lucide-react";
import { OrderStatusBadge } from "@/components/orders/order-status-badge";
import { formatUsd } from "@/lib/format";
import type { Order } from "@/lib/data/types";

interface OrdersTableProps {
  orders: Order[];
}

export function OrdersTable({ orders }: OrdersTableProps) {
  return (
    <div className="hidden overflow-x-auto rounded-2xl border border-border bg-card lg:block">
      <table className="w-full text-left text-xs">
        <thead className="border-b border-border/80 bg-secondary/30 text-[11px] font-semibold uppercase tracking-[0.1em] text-muted-foreground">
          <tr>
            <th scope="col" className="py-3.5 pl-6 pr-4">
              Order
            </th>
            <th scope="col" className="py-3.5 px-4">
              Product / Item
            </th>
            <th scope="col" className="py-3.5 px-4">
              Method
            </th>
            <th scope="col" className="py-3.5 px-4">
              Date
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
          {orders.map((order) => {
            const dateStr = new Date(order.createdAt).toLocaleDateString(
              "en-US",
              {
                month: "short",
                day: "numeric",
                year: "numeric",
              },
            );

            const isTopup = order.purpose === "wallet_topup";
            const isWallet = order.paymentMethod === "wallet_balance";

            return (
              <tr
                key={order.id}
                className="group transition hover:bg-secondary/40"
              >
                <td className="py-4 pl-6 pr-4">
                  <Link
                    href={`/orders/${order.id}`}
                    className="font-mono font-medium text-foreground hover:text-primary"
                  >
                    {order.orderNumber}
                  </Link>
                </td>
                <td className="py-4 px-4 max-w-xs truncate text-foreground font-medium">
                  {isTopup ? (
                    <span className="flex items-center gap-1.5 text-info">
                      <Wallet className="size-3.5" />
                      Wallet Top-up
                    </span>
                  ) : (
                    <span className="flex items-center gap-1.5">
                      <Package className="size-3.5 text-muted-foreground" />
                      {order.product?.name ?? "Digital Gaming Item"}
                    </span>
                  )}
                </td>
                <td className="py-4 px-4 text-muted-foreground">
                  {isWallet ? "Wallet (0% fee)" : "Direct Crypto"}
                </td>
                <td className="py-4 px-4 font-mono text-muted-foreground">
                  {dateStr}
                </td>
                <td className="py-4 px-4">
                  <OrderStatusBadge status={order.status} />
                </td>
                <td className="py-4 px-4 text-right font-mono font-semibold tabular-nums text-foreground">
                  {formatUsd(order.totalUsd)}
                </td>
                <td className="py-4 pl-4 pr-6 text-right">
                  <Link
                    href={`/orders/${order.id}`}
                    className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:text-primary/80"
                  >
                    View
                    <ArrowUpRight className="size-3" />
                  </Link>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
