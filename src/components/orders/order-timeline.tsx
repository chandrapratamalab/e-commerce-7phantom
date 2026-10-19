import { Check, Clock, Loader2, ShieldAlert } from "lucide-react";
import type { Order } from "@/lib/data/types";
import { cn } from "cn";

interface OrderTimelineProps {
  order: Order;
}

export function OrderTimeline({ order }: OrderTimelineProps) {
  const isFulfilled = order.status === "fulfilled";
  const isFulfilling = order.status === "fulfilling";
  const isPaid = order.status === "paid" || isFulfilling || isFulfilled;
  const isHold = order.status === "on_hold";
  const isExpired = order.status === "expired";
  const isCancelled = order.status === "cancelled";

  const timeline = [
    {
      title: "Order Placed",
      time: new Date(order.createdAt).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
      state: "done" as const,
    },
    {
      title: order.paymentMethod === "wallet_balance" ? "Paid with Wallet" : "Crypto Received",
      time: isPaid
        ? "Confirmed"
        : isExpired
          ? "Expired"
          : isCancelled
            ? "Cancelled"
            : "Pending",
      state: isPaid
        ? ("done" as const)
        : isExpired || isCancelled
          ? ("failed" as const)
          : ("current" as const),
    },
    {
      title: order.deliveryMethod === "auto" ? "Instant Stock Allocation" : "Manual Service Setup",
      time: isFulfilled ? "Completed" : isHold ? "AML Hold" : isFulfilling ? "In Progress" : "Queued",
      state: isFulfilled
        ? ("done" as const)
        : isHold
          ? ("hold" as const)
          : isFulfilling
            ? ("current" as const)
            : ("upcoming" as const),
    },
    {
      title: "Delivered",
      time: isFulfilled ? "Ready" : "Awaiting step",
      state: isFulfilled ? ("done" as const) : ("upcoming" as const),
    },
  ];

  return (
    <div className="rounded-2xl border border-border bg-card p-6">
      <h3 className="font-heading text-sm font-semibold uppercase tracking-[0.1em] text-muted-foreground">
        Order Timeline
      </h3>
      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {timeline.map((item) => (
          <div
            key={item.title}
            className={cn(
              "flex flex-col rounded-xl border p-3 transition",
              item.state === "done"
                ? "border-success/30 bg-success/5 text-success"
                : item.state === "current"
                  ? "border-primary/50 bg-primary/10 text-primary"
                  : item.state === "hold"
                    ? "border-danger/40 bg-danger/10 text-danger"
                    : item.state === "failed"
                      ? "border-border bg-muted/40 text-muted-foreground"
                      : "border-border/60 bg-secondary/30 text-muted-foreground",
            )}
          >
            <div className="flex items-center gap-1.5 text-xs font-semibold">
              {item.state === "done" ? (
                <Check className="size-3.5" />
              ) : item.state === "current" ? (
                <Loader2 className="size-3.5 animate-spin" />
              ) : item.state === "hold" ? (
                <ShieldAlert className="size-3.5" />
              ) : (
                <Clock className="size-3.5" />
              )}
              <span>{item.title}</span>
            </div>
            <span className="mt-1 font-mono text-[11px] opacity-80">
              {item.time}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
