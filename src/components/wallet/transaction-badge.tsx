import { ArrowDownLeft, ArrowUpRight, RotateCcw, ShieldAlert, Sparkles } from "lucide-react";
import type { TransactionType } from "@/lib/data/types";

interface TransactionBadgeProps {
  type: TransactionType;
}

export function TransactionBadge({ type }: TransactionBadgeProps) {
  switch (type) {
    case "topup":
      return (
        <span className="inline-flex items-center gap-1 rounded-md border border-info/30 bg-info/10 px-2 py-0.5 font-sans text-[11px] font-medium uppercase tracking-[0.08em] text-info">
          <ArrowDownLeft className="size-3" />
          Top-up
        </span>
      );
    case "purchase":
      return (
        <span className="inline-flex items-center gap-1 rounded-md border border-border bg-muted/60 px-2 py-0.5 font-sans text-[11px] font-medium uppercase tracking-[0.08em] text-muted-foreground">
          <ArrowUpRight className="size-3" />
          Purchase
        </span>
      );
    case "refund":
      return (
        <span className="inline-flex items-center gap-1 rounded-md border border-success/30 bg-success/10 px-2 py-0.5 font-sans text-[11px] font-medium uppercase tracking-[0.08em] text-success">
          <RotateCcw className="size-3" />
          Refund
        </span>
      );
    case "overpayment_credit":
      return (
        <span className="inline-flex items-center gap-1 rounded-md border border-primary/30 bg-primary/10 px-2 py-0.5 font-sans text-[11px] font-medium uppercase tracking-[0.08em] text-primary">
          <Sparkles className="size-3" />
          Overpay Credit
        </span>
      );
    case "adjustment":
    default:
      return (
        <span className="inline-flex items-center gap-1 rounded-md border border-warning/30 bg-warning/10 px-2 py-0.5 font-sans text-[11px] font-medium uppercase tracking-[0.08em] text-warning">
          <ShieldAlert className="size-3" />
          Adjustment
        </span>
      );
  }
}
