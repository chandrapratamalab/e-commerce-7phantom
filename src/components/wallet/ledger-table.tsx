"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, History, Receipt } from "lucide-react";
import { TransactionBadge } from "@/components/wallet/transaction-badge";
import { formatUsd } from "@/lib/format";
import type { WalletTransaction } from "@/lib/data/types";
import { cn } from "cn";

interface LedgerTableProps {
  transactions: WalletTransaction[];
}

type FilterType = "all" | "topup" | "purchase" | "refund";

export function LedgerTable({ transactions }: LedgerTableProps) {
  const [activeFilter, setActiveFilter] = useState<FilterType>("all");

  const filtered = transactions.filter((tx) => {
    if (activeFilter === "all") return true;
    if (activeFilter === "topup") return tx.type === "topup";
    if (activeFilter === "purchase") return tx.type === "purchase";
    if (activeFilter === "refund") {
      return (
        tx.type === "refund" ||
        tx.type === "overpayment_credit" ||
        tx.type === "adjustment"
      );
    }
    return true;
  });

  return (
    <div className="mt-8 rounded-2xl border border-border bg-card p-5 sm:p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="flex items-center gap-2 font-heading text-lg font-semibold tracking-tight text-foreground">
            <History className="size-4 text-primary" />
            Transaction Ledger
          </h2>
          <p className="text-xs text-muted-foreground">
            Immutable log of all credits, checkouts, and adjustments.
          </p>
        </div>

        {/* Filter pills */}
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { id: "all", label: "All" },
              { id: "topup", label: "Top-ups" },
              { id: "purchase", label: "Purchases" },
              { id: "refund", label: "Refunds & Credits" },
            ] as const
          ).map((filter) => (
            <button
              key={filter.id}
              type="button"
              onClick={() => setActiveFilter(filter.id)}
              className={cn(
                "rounded-lg px-2.5 py-1 text-xs font-medium transition",
                activeFilter === filter.id
                  ? "border border-primary/40 bg-primary/10 text-primary"
                  : "border border-border/60 bg-secondary/50 text-muted-foreground hover:bg-secondary hover:text-foreground",
              )}
            >
              {filter.label}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <div className="flex size-12 items-center justify-center rounded-xl border border-border bg-secondary text-muted-foreground">
            <Receipt className="size-6" />
          </div>
          <h3 className="mt-4 font-heading text-base font-medium text-foreground">
            No transactions found
          </h3>
          <p className="mt-1 text-xs text-muted-foreground">
            {activeFilter === "all"
              ? "Your wallet activity will appear here once you top up or purchase."
              : `No transactions matching the "${activeFilter}" filter.`}
          </p>
        </div>
      ) : (
        <>
          {/* Desktop Table */}
          <div className="mt-5 hidden overflow-x-auto lg:block">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-border/80 text-[11px] font-semibold uppercase tracking-[0.1em] text-muted-foreground">
                <tr>
                  <th scope="col" className="pb-3 pr-4">
                    Date & Time
                  </th>
                  <th scope="col" className="pb-3 px-4">
                    Type
                  </th>
                  <th scope="col" className="pb-3 px-4">
                    Description
                  </th>
                  <th scope="col" className="pb-3 px-4 text-right">
                    Amount
                  </th>
                  <th scope="col" className="pb-3 px-4 text-right">
                    Fee
                  </th>
                  <th scope="col" className="pb-3 pl-4 text-right">
                    Balance After
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/40">
                {filtered.map((tx) => {
                  const isPositive = tx.amount > 0;
                  const dateStr = new Date(tx.createdAt).toLocaleDateString(
                    "en-US",
                    {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    },
                  );

                  return (
                    <tr
                      key={tx.id}
                      className="group transition hover:bg-secondary/40"
                    >
                      <td className="py-3.5 pr-4 font-mono text-muted-foreground">
                        {dateStr}
                      </td>
                      <td className="py-3.5 px-4">
                        <TransactionBadge type={tx.type} />
                      </td>
                      <td className="py-3.5 px-4 max-w-xs truncate text-foreground">
                        {tx.note || "Wallet transaction"}
                        {tx.orderId ? (
                          <Link
                            href={`/orders/${tx.orderId}`}
                            className="ml-2 inline-flex items-center text-[11px] font-mono text-primary/80 hover:text-primary"
                          >
                            <span>view</span>
                            <ArrowUpRight className="size-2.5" />
                          </Link>
                        ) : null}
                      </td>
                      <td
                        className={cn(
                          "py-3.5 px-4 text-right font-mono font-medium tabular-nums",
                          isPositive ? "text-success" : "text-foreground",
                        )}
                      >
                        {isPositive ? "+" : ""}
                        {formatUsd(tx.amount)}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono tabular-nums text-muted-foreground">
                        {tx.feeAmount > 0 ? formatUsd(tx.feeAmount) : "—"}
                      </td>
                      <td className="py-3.5 pl-4 text-right font-mono font-semibold tabular-nums text-foreground">
                        {formatUsd(tx.balanceAfter)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile Card List */}
          <div className="mt-4 divide-y divide-border/50 lg:hidden">
            {filtered.map((tx) => {
              const isPositive = tx.amount > 0;
              const dateStr = new Date(tx.createdAt).toLocaleDateString(
                "en-US",
                {
                  month: "short",
                  day: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                },
              );

              return (
                <div key={tx.id} className="py-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <TransactionBadge type={tx.type} />
                    <span
                      className={cn(
                        "font-mono font-semibold tabular-nums",
                        isPositive ? "text-success" : "text-foreground",
                      )}
                    >
                      {isPositive ? "+" : ""}
                      {formatUsd(tx.amount)}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-foreground">
                    {tx.note || "Wallet transaction"}
                  </p>
                  <div className="mt-2 flex items-center justify-between text-[11px] text-muted-foreground">
                    <span className="font-mono">{dateStr}</span>
                    <span className="font-mono">
                      Bal:{" "}
                      <span className="font-semibold text-foreground">
                        {formatUsd(tx.balanceAfter)}
                      </span>
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
