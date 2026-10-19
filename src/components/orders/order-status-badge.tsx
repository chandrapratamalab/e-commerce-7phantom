import {
  Ban,
  CheckCircle2,
  Clock,
  Clock3,
  Loader2,
  ShieldAlert,
} from "lucide-react";
import type { OrderStatus } from "@/lib/data/types";
import { cn } from "cn";

interface OrderStatusBadgeProps {
  status: OrderStatus;
  className?: string;
}

export function OrderStatusBadge({ status, className }: OrderStatusBadgeProps) {
  switch (status) {
    case "pending_payment":
      return (
        <span
          className={cn(
            "inline-flex items-center gap-1.5 rounded-full border border-warning/30 bg-warning/10 px-2.5 py-0.5 font-sans text-xs font-medium text-warning",
            className,
          )}
        >
          <Clock3 className="size-3" />
          Awaiting payment
        </span>
      );
    case "paid":
      return (
        <span
          className={cn(
            "inline-flex items-center gap-1.5 rounded-full border border-info/30 bg-info/10 px-2.5 py-0.5 font-sans text-xs font-medium text-info",
            className,
          )}
        >
          <CheckCircle2 className="size-3" />
          Paid
        </span>
      );
    case "fulfilling":
      return (
        <span
          className={cn(
            "inline-flex items-center gap-1.5 rounded-full border border-primary/40 bg-primary/10 px-2.5 py-0.5 font-sans text-xs font-medium text-primary",
            className,
          )}
        >
          <Loader2 className="size-3 animate-spin" />
          Preparing delivery
        </span>
      );
    case "fulfilled":
      return (
        <span
          className={cn(
            "inline-flex items-center gap-1.5 rounded-full border border-success/30 bg-success/10 px-2.5 py-0.5 font-sans text-xs font-medium text-success",
            className,
          )}
        >
          <CheckCircle2 className="size-3" />
          Delivered
        </span>
      );
    case "on_hold":
      return (
        <span
          className={cn(
            "inline-flex items-center gap-1.5 rounded-full border border-danger/40 bg-danger/10 px-2.5 py-0.5 font-sans text-xs font-medium text-danger",
            className,
          )}
        >
          <ShieldAlert className="size-3" />
          Under review
        </span>
      );
    case "cancelled":
      return (
        <span
          className={cn(
            "inline-flex items-center gap-1.5 rounded-full border border-border bg-muted/60 px-2.5 py-0.5 font-sans text-xs font-medium text-muted-foreground",
            className,
          )}
        >
          <Ban className="size-3" />
          Cancelled
        </span>
      );
    case "expired":
    default:
      return (
        <span
          className={cn(
            "inline-flex items-center gap-1.5 rounded-full border border-border bg-muted/60 px-2.5 py-0.5 font-sans text-xs font-medium text-muted-foreground",
            className,
          )}
        >
          <Clock className="size-3" />
          Expired
        </span>
      );
  }
}
