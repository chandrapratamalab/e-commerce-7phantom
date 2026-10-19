import Link from "next/link";
import { ArrowRight, Clock3 } from "lucide-react";
import { formatUsd } from "@/lib/format";
import type { Order } from "@/lib/data/types";

export function TopupBanner({ order }: { order: Order }) {
  return (
    <div className="relative mb-6 flex flex-col items-start justify-between gap-4 overflow-hidden rounded-xl border border-warning/40 bg-warning/5 p-4 sm:flex-row sm:items-center">
      <div className="flex items-start gap-3">
        <Clock3 className="mt-0.5 size-5 shrink-0 text-warning" />
        <div>
          <p className="text-sm font-medium text-foreground">
            You have a pending top-up invoice ({order.orderNumber})
          </p>
          <p className="text-xs text-muted-foreground">
            Amount:{" "}
            <span className="font-mono tabular-nums text-foreground">
              {formatUsd(order.totalUsd)}
            </span>{" "}
            (includes 3% fee). Send crypto before the timer expires to credit
            your wallet.
          </p>
        </div>
      </div>
      <Link
        href={`/pay/${order.id}`}
        className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-warning/50 bg-warning/10 px-3.5 py-1.5 text-xs font-medium text-warning transition hover:bg-warning/20"
      >
        Complete payment
        <ArrowRight className="size-3.5" />
      </Link>
    </div>
  );
}
