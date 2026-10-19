"use client";

import { useState } from "react";
import { History, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import type { AuditLog } from "@/lib/data/types";

interface AuditLogTableProps {
  logs: AuditLog[];
}

export function AuditLogTable({ logs }: AuditLogTableProps) {
  const [selectedLog, setSelectedLog] = useState<AuditLog | null>(null);
  const [search, setSearch] = useState("");
  const [actionFilter, setActionFilter] = useState("all");

  const filtered = logs.filter((log) => {
    if (actionFilter !== "all" && !log.action.startsWith(actionFilter))
      return false;
    if (search) {
      const q = search.toLowerCase();
      if (
        !log.actorEmail.toLowerCase().includes(q) &&
        !log.action.toLowerCase().includes(q) &&
        !log.entity.toLowerCase().includes(q)
      ) {
        return false;
      }
    }
    return true;
  });

  return (
    <div className="space-y-4">
      {/* Search & Filter Bar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search actor, action, or entity..."
            className="h-9 rounded-xl border-border bg-secondary/50 pl-9 text-xs focus-visible:border-primary"
          />
        </div>

        <select
          value={actionFilter}
          onChange={(e) => setActionFilter(e.target.value)}
          className="h-9 rounded-xl border border-border bg-secondary/60 px-3 text-xs text-foreground outline-none"
        >
          <option value="all">All Actions</option>
          <option value="product">Products</option>
          <option value="order">Orders & Fulfillment</option>
          <option value="stock">Stock Imports</option>
          <option value="coupon">Coupons</option>
          <option value="settings">Settings</option>
          <option value="aml">AML Reviews</option>
        </select>
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-2xl border border-border bg-card">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-border/80 bg-secondary/30 text-[11px] font-semibold uppercase tracking-[0.1em] text-muted-foreground">
            <tr>
              <th scope="col" className="py-3.5 pl-6 pr-4">
                Timestamp
              </th>
              <th scope="col" className="py-3.5 px-4">
                Operator / Actor
              </th>
              <th scope="col" className="py-3.5 px-4">
                Action
              </th>
              <th scope="col" className="py-3.5 px-4">
                Entity
              </th>
              <th scope="col" className="py-3.5 pl-4 pr-6 text-right">
                Diff
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/40 font-mono">
            {filtered.map((log) => {
              const dateStr = new Date(log.createdAt).toLocaleString("en-US", {
                month: "short",
                day: "numeric",
                hour: "2-digit",
                minute: "2-digit",
              });

              return (
                <tr
                  key={log.id}
                  className="group transition hover:bg-secondary/40"
                >
                  <td className="py-3.5 pl-6 pr-4 text-muted-foreground">
                    {dateStr}
                  </td>
                  <td className="py-3.5 px-4 font-sans text-foreground">
                    {log.actorEmail}
                  </td>
                  <td className="py-3.5 px-4">
                    <span className="rounded-md border border-border bg-secondary px-2 py-0.5 text-[11px] font-semibold text-primary">
                      {log.action}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 max-w-xs truncate text-foreground font-sans">
                    {log.entity}
                  </td>
                  <td className="py-3.5 pl-4 pr-6 text-right font-sans">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setSelectedLog(log)}
                      className="h-7 text-xs"
                    >
                      View Diff
                    </Button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Diff Drawer */}
      <Sheet
        open={Boolean(selectedLog)}
        onOpenChange={(open) => !open && setSelectedLog(null)}
      >
        <SheetContent side="right" className="w-[480px] max-w-[90vw] bg-card p-6 overflow-y-auto">
          {selectedLog ? (
            <div className="space-y-6">
              <SheetHeader className="text-left border-b border-border/80 pb-4">
                <div className="flex items-center gap-2">
                  <History className="size-4 text-primary" />
                  <SheetTitle className="font-heading text-lg font-bold text-foreground">
                    Audit Log Entry
                  </SheetTitle>
                </div>
                <SheetDescription className="font-mono text-xs text-muted-foreground">
                  Action: {selectedLog.action} · Actor: {selectedLog.actorEmail}
                </SheetDescription>
              </SheetHeader>

              <div className="rounded-xl border border-border bg-secondary/50 p-4 space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Entity Target:</span>
                  <span className="font-mono font-semibold text-foreground">
                    {selectedLog.entity}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Entity ID:</span>
                  <span className="font-mono text-foreground">
                    {selectedLog.entityId}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Timestamp:</span>
                  <span className="font-mono text-muted-foreground">
                    {new Date(selectedLog.createdAt).toISOString()}
                  </span>
                </div>
              </div>

              {/* Changes Diff Display */}
              <div className="space-y-3">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Delta Comparison (Before vs After)
                </h4>

                <div className="overflow-x-auto rounded-xl border border-border bg-background p-3">
                  <pre className="font-mono text-[11px] leading-relaxed text-foreground">
                    {JSON.stringify(selectedLog.changes, null, 2)}
                  </pre>
                </div>
              </div>
            </div>
          ) : null}
        </SheetContent>
      </Sheet>
    </div>
  );
}
