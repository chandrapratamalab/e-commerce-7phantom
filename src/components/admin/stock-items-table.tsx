"use client";

import { useState } from "react";
import { Check, Copy, Eye, KeyRound, ShieldAlert } from "lucide-react";
import { adminRevealStockSecretAction } from "@/actions/admin";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { StockItem } from "@/lib/data/types";
import { cn } from "cn";

interface StockItemsTableProps {
  items: StockItem[];
}

export function StockItemsTable({ items }: StockItemsTableProps) {
  const [selectedItem, setSelectedItem] = useState<StockItem | null>(null);
  const [revealedSecret, setRevealedSecret] = useState<string | null>(null);
  const [isRevealing, setIsRevealing] = useState(false);
  const [isCopied, setIsCopied] = useState(false);

  function handleOpenDialog(item: StockItem) {
    setSelectedItem(item);
    setRevealedSecret(null);
    setIsCopied(false);
  }

  function handleCloseDialog() {
    setSelectedItem(null);
    setRevealedSecret(null);
    setIsCopied(false);
  }

  async function handleConfirmReveal() {
    if (!selectedItem || isRevealing) return;
    setIsRevealing(true);
    try {
      const res = await adminRevealStockSecretAction(selectedItem.id);
      if (res.ok) {
        setRevealedSecret(res.secret);
      }
    } finally {
      setIsRevealing(false);
    }
  }

  function handleCopySecret() {
    if (!revealedSecret) return;
    navigator.clipboard.writeText(revealedSecret);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  }

  return (
    <div className="space-y-4">
      <div className="overflow-x-auto rounded-2xl border border-border bg-card">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-border/80 bg-secondary/30 text-[11px] font-semibold uppercase tracking-[0.1em] text-muted-foreground">
            <tr>
              <th scope="col" className="py-3.5 pl-6 pr-4">
                Item ID
              </th>
              <th scope="col" className="py-3.5 px-4">
                Batch
              </th>
              <th scope="col" className="py-3.5 px-4">
                Masked Secret
              </th>
              <th scope="col" className="py-3.5 px-4 text-center">
                Status
              </th>
              <th scope="col" className="py-3.5 px-4">
                Order Assignment
              </th>
              <th scope="col" className="py-3.5 pl-4 pr-6 text-right">
                Action
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/40 font-mono">
            {items.map((item) => (
              <tr key={item.id} className="transition hover:bg-secondary/40">
                <td className="py-3.5 pl-6 pr-4 text-muted-foreground">
                  {item.id}
                </td>
                <td className="py-3.5 px-4 text-foreground font-semibold">
                  {item.batchId}
                </td>
                <td className="py-3.5 px-4 font-bold tracking-wider text-foreground">
                  {item.masked}
                </td>
                <td className="py-3.5 px-4 text-center">
                  <span
                    className={cn(
                      "rounded-full px-2 py-0.5 text-[10px] font-sans font-medium uppercase",
                      item.status === "available"
                        ? "border border-success/30 bg-success/10 text-success"
                        : item.status === "reserved"
                          ? "border border-warning/30 bg-warning/10 text-warning"
                          : "border border-border bg-muted/60 text-muted-foreground",
                    )}
                  >
                    {item.status}
                  </span>
                </td>
                <td className="py-3.5 px-4 text-xs font-sans text-muted-foreground">
                  {item.orderId ? (
                    <span className="font-mono text-primary">{item.orderId}</span>
                  ) : (
                    "—"
                  )}
                </td>
                <td className="py-3.5 pl-4 pr-6 text-right font-sans">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => handleOpenDialog(item)}
                    className="h-7 gap-1 rounded-lg text-[11px]"
                  >
                    <Eye className="size-3 text-muted-foreground" />
                    Reveal
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Reveal Dialog */}
      <Dialog open={Boolean(selectedItem)} onOpenChange={handleCloseDialog}>
        <DialogContent className="sm:max-w-md bg-card border-border">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 font-heading text-base font-bold text-foreground">
              <KeyRound className="size-4 text-primary" />
              Operator Stock Inspection
            </DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground">
              Reviewing unmasked secret codes is audited. Never distribute keys outside of the official fulfillment pipeline.
            </DialogDescription>
          </DialogHeader>

          {selectedItem ? (
            <div className="space-y-4 py-2">
              <div className="rounded-xl border border-border bg-secondary/50 p-3 space-y-1 text-xs">
                <div className="flex justify-between text-muted-foreground">
                  <span>Item ID:</span>
                  <span className="font-mono text-foreground">{selectedItem.id}</span>
                </div>
                <div className="flex justify-between text-muted-foreground">
                  <span>Batch Ref:</span>
                  <span className="font-mono text-foreground">{selectedItem.batchId}</span>
                </div>
                <div className="flex justify-between text-muted-foreground">
                  <span>Status:</span>
                  <span className="capitalize font-mono text-foreground">{selectedItem.status}</span>
                </div>
              </div>

              {revealedSecret ? (
                <div className="rounded-xl border border-primary/40 bg-primary/10 p-4 text-center">
                  <p className="text-[11px] font-medium uppercase tracking-wider text-primary">
                    Unmasked Secret Code
                  </p>
                  <p className="mt-1 font-mono text-base font-bold tracking-wider text-foreground select-all">
                    {revealedSecret}
                  </p>
                  <Button
                    type="button"
                    size="sm"
                    onClick={handleCopySecret}
                    className="mt-3 h-8 gap-1.5 rounded-lg text-xs"
                  >
                    {isCopied ? (
                      <>
                        <Check className="size-3.5 text-success" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="size-3.5" />
                        Copy Code
                      </>
                    )}
                  </Button>
                </div>
              ) : (
                <div className="flex items-start gap-2.5 rounded-xl border border-warning/40 bg-warning/5 p-3 text-xs text-warning">
                  <ShieldAlert className="mt-0.5 size-4 shrink-0" />
                  <span>
                    Clicking Confirm will decrypt this inventory item in memory and log an audit trail entry.
                  </span>
                </div>
              )}
            </div>
          ) : null}

          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleCloseDialog}
              className="rounded-lg text-xs"
            >
              Close
            </Button>
            {!revealedSecret ? (
              <Button
                type="button"
                size="sm"
                disabled={isRevealing}
                onClick={handleConfirmReveal}
                className="rounded-lg text-xs font-semibold"
              >
                {isRevealing ? "Decrypting..." : "Confirm & Reveal"}
              </Button>
            ) : null}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
