"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Code2,
  Coins,
  History,
  RefreshCw,
  Search,
} from "lucide-react";
import { adminReverifyPaymentAction } from "@/actions/admin";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import type { Payment } from "@/lib/data/types";
import { cn } from "cn";

interface PaymentTableProps {
  payments: Payment[];
}

export function PaymentTable({ payments: initialPayments }: PaymentTableProps) {
  const [payments, setPayments] = useState(initialPayments);
  const [selectedPayment, setSelectedPayment] = useState<Payment | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [search, setSearch] = useState("");
  const [isReverifying, setIsReverifying] = useState(false);
  const [reverifySuccess, setReverifySuccess] = useState(false);

  const filtered = payments.filter((p) => {
    if (statusFilter !== "all" && p.status !== statusFilter) return false;
    if (search) {
      const q = search.toLowerCase();
      if (
        !p.invoiceId.toLowerCase().includes(q) &&
        !p.orderId.toLowerCase().includes(q) &&
        !p.payAddress.toLowerCase().includes(q)
      ) {
        return false;
      }
    }
    return true;
  });

  async function handleReverify() {
    if (!selectedPayment || isReverifying) return;
    setIsReverifying(true);
    setReverifySuccess(false);
    try {
      const res = await adminReverifyPaymentAction(selectedPayment.id);
      if (res.ok) {
        setSelectedPayment(res.payment);
        setPayments((prev) =>
          prev.map((p) => (p.id === res.payment.id ? res.payment : p)),
        );
        setReverifySuccess(true);
        setTimeout(() => setReverifySuccess(false), 2000);
      }
    } finally {
      setIsReverifying(false);
    }
  }

  return (
    <div className="space-y-4">
      {/* Search & Filter */}
      <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search invoice, order ID, or address..."
            className="h-9 rounded-xl border-border bg-secondary/50 pl-9 text-xs focus-visible:border-primary"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="h-9 rounded-xl border border-border bg-secondary/60 px-3 text-xs text-foreground outline-none"
        >
          <option value="all">All Payment Statuses</option>
          <option value="waiting">Waiting</option>
          <option value="confirming">Confirming</option>
          <option value="finished">Paid / Finished</option>
          <option value="partially_paid">Partially Paid</option>
          <option value="hold">On Hold (AML)</option>
          <option value="expired">Expired</option>
        </select>
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-2xl border border-border bg-card">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-border/80 bg-secondary/30 text-[11px] font-semibold uppercase tracking-[0.1em] text-muted-foreground">
            <tr>
              <th scope="col" className="py-3.5 pl-6 pr-4">
                Invoice ID
              </th>
              <th scope="col" className="py-3.5 px-4">
                Order
              </th>
              <th scope="col" className="py-3.5 px-4">
                Asset & Rail
              </th>
              <th scope="col" className="py-3.5 px-4 text-right">
                Expected
              </th>
              <th scope="col" className="py-3.5 px-4 text-right">
                Actually Received
              </th>
              <th scope="col" className="py-3.5 px-4 text-center">
                Status
              </th>
              <th scope="col" className="py-3.5 px-4 text-center">
                AML Risk
              </th>
              <th scope="col" className="py-3.5 pl-4 pr-6 text-right">
                Events
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/40 font-mono">
            {filtered.map((p) => {
              const isOverpaid =
                p.actuallyAmount && p.actuallyAmount > p.expectedAmount;
              const isUnderpaid =
                p.actuallyAmount && p.actuallyAmount < p.expectedAmount;

              return (
                <tr
                  key={p.id}
                  className="group transition hover:bg-secondary/40"
                >
                  <td className="py-3.5 pl-6 pr-4">
                    <button
                      type="button"
                      onClick={() => setSelectedPayment(p)}
                      className="font-bold text-foreground hover:text-primary text-left"
                    >
                      {p.invoiceId}
                    </button>
                  </td>
                  <td className="py-3.5 px-4">
                    <Link
                      href={`/admin/orders/${p.orderId}`}
                      className="text-primary hover:underline"
                    >
                      {p.orderId}
                    </Link>
                  </td>
                  <td className="py-3.5 px-4 font-bold text-info">
                    {p.payCurrency} ({p.payNetwork})
                  </td>
                  <td className="py-3.5 px-4 text-right tabular-nums text-foreground">
                    {p.expectedAmount} {p.payCurrency}
                  </td>
                  <td
                    className={cn(
                      "py-3.5 px-4 text-right tabular-nums font-semibold",
                      isOverpaid
                        ? "text-success"
                        : isUnderpaid
                          ? "text-warning"
                          : "text-foreground",
                    )}
                  >
                    {p.actuallyAmount
                      ? `${p.actuallyAmount} ${p.payCurrency}`
                      : "—"}
                  </td>
                  <td className="py-3.5 px-4 text-center font-sans">
                    <span
                      className={cn(
                        "rounded-full px-2 py-0.5 text-[10px] font-medium uppercase",
                        p.status === "finished" || p.status === "confirmed"
                          ? "border border-success/30 bg-success/10 text-success"
                          : p.status === "hold"
                            ? "border border-danger/40 bg-danger/10 text-danger"
                            : p.status === "partially_paid"
                              ? "border border-warning/40 bg-warning/10 text-warning"
                              : p.status === "confirming"
                                ? "border border-primary/40 bg-primary/10 text-primary"
                                : "border border-border bg-muted/60 text-muted-foreground",
                      )}
                    >
                      {p.status}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-center font-sans">
                    {p.amlResult ? (
                      <span
                        className={cn(
                          "rounded-md px-1.5 py-0.5 text-[10px] font-bold font-mono",
                          p.amlResult.riskLevel === "high"
                            ? "bg-danger text-danger-foreground"
                            : "bg-success/20 text-success",
                        )}
                      >
                        {p.amlResult.riskScore}
                      </span>
                    ) : (
                      <span className="text-muted-foreground text-[11px]">—</span>
                    )}
                  </td>
                  <td className="py-3.5 pl-4 pr-6 text-right font-sans">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setSelectedPayment(p)}
                      className="h-7 gap-1 rounded-lg text-xs"
                    >
                      <History className="size-3 text-muted-foreground" />
                      Payload ({p.events.length})
                    </Button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Payment Event Drawer */}
      <Sheet
        open={Boolean(selectedPayment)}
        onOpenChange={(open) => !open && setSelectedPayment(null)}
      >
        <SheetContent side="right" className="w-[450px] max-w-[90vw] bg-card p-6 overflow-y-auto">
          {selectedPayment ? (
            <div className="space-y-6">
              <SheetHeader className="text-left border-b border-border/80 pb-4">
                <div className="flex items-center gap-2">
                  <Coins className="size-4 text-info" />
                  <SheetTitle className="font-heading text-lg font-bold text-foreground">
                    Payment Event Drawer
                  </SheetTitle>
                </div>
                <SheetDescription className="font-mono text-xs text-muted-foreground">
                  Invoice: {selectedPayment.invoiceId} · Rail:{" "}
                  {selectedPayment.payCurrency} ({selectedPayment.payNetwork})
                </SheetDescription>
              </SheetHeader>

              {/* Quick Details */}
              <div className="rounded-xl border border-border bg-secondary/50 p-4 space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Deposit Address:</span>
                  <span className="font-mono text-foreground truncate max-w-[200px]">
                    {selectedPayment.payAddress}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Expected:</span>
                  <span className="font-mono text-foreground">
                    {selectedPayment.expectedAmount} {selectedPayment.payCurrency}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Expires:</span>
                  <span className="font-mono text-muted-foreground">
                    {new Date(selectedPayment.expiresAt).toLocaleTimeString()}
                  </span>
                </div>
              </div>

              {/* Reverify Action */}
              <div className="flex items-center justify-between rounded-xl border border-border bg-card p-4">
                <div>
                  <p className="text-xs font-semibold text-foreground">
                    NOWPayments Node Sync
                  </p>
                  <p className="text-[11px] text-muted-foreground">
                    Re-poll provider status to resolve out-of-order IPN hints.
                  </p>
                </div>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={isReverifying}
                  onClick={handleReverify}
                  className="h-8 gap-1.5 text-xs font-semibold"
                >
                  <RefreshCw
                    className={cn("size-3", isReverifying && "animate-spin")}
                  />
                  {reverifySuccess ? "Synced!" : "Reverify"}
                </Button>
              </div>

              {/* Event Logs Timeline with JSON */}
              <div className="space-y-3">
                <h4 className="flex items-center gap-2 font-heading text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  <Code2 className="size-3.5 text-primary" />
                  Recorded Webhook Payloads ({selectedPayment.events.length})
                </h4>

                <div className="space-y-3">
                  {selectedPayment.events.map((evt) => (
                    <div
                      key={evt.id}
                      className="rounded-xl border border-border/80 bg-secondary/30 p-3 space-y-2"
                    >
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-mono font-bold text-primary capitalize">
                          status: {evt.eventStatus}
                        </span>
                        <span className="font-mono text-[10px] text-muted-foreground">
                          {new Date(evt.createdAt).toLocaleTimeString()}
                        </span>
                      </div>
                      <pre className="overflow-x-auto rounded-lg bg-background p-2.5 font-mono text-[10px] text-foreground leading-relaxed">
                        {JSON.stringify(evt.payload, null, 2)}
                      </pre>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : null}
        </SheetContent>
      </Sheet>
    </div>
  );
}
