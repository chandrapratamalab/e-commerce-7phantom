"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  Edit,
  Loader2,
  Plus,
  Tag,
} from "lucide-react";
import {
  adminCreateCouponAction,
  adminUpdateCouponAction,
} from "@/actions/admin";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { MOCK_CURRENT_DATE } from "@/lib/constants";
import { formatUsd } from "@/lib/format";
import type { Coupon, CouponType } from "@/lib/data/types";

interface CouponTableProps {
  coupons: Coupon[];
}

export function CouponTable({ coupons: initialCoupons }: CouponTableProps) {
  const router = useRouter();
  const [coupons, setCoupons] = useState(initialCoupons);

  // Dialog state
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [dialogMode, setDialogMode] = useState<"create" | "edit">("create");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  // Form fields
  const [code, setCode] = useState("");
  const [discountType, setDiscountType] = useState<CouponType>("percent");
  const [discountValue, setDiscountValue] = useState("10");
  const [minSubtotal, setMinSubtotal] = useState("15");
  const [usageLimit, setUsageLimit] = useState<string>("500");
  const [isActive, setIsActive] = useState(true);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function handleOpenCreate() {
    setDialogMode("create");
    setSelectedId(null);
    setCode("");
    setDiscountType("percent");
    setDiscountValue("10");
    setMinSubtotal("15");
    setUsageLimit("500");
    setIsActive(true);
    setError(null);
    setIsDialogOpen(true);
  }

  function handleOpenEdit(cpn: Coupon) {
    setDialogMode("edit");
    setSelectedId(cpn.id);
    setCode(cpn.code);
    setDiscountType(cpn.discountType);
    setDiscountValue(cpn.discountValue.toString());
    setMinSubtotal(cpn.minSubtotal.toString());
    setUsageLimit(cpn.usageLimit?.toString() ?? "");
    setIsActive(cpn.isActive);
    setError(null);
    setIsDialogOpen(true);
  }

  async function handleToggleActive(cpn: Coupon) {
    const next = !cpn.isActive;
    setCoupons((prev) =>
      prev.map((c) => (c.id === cpn.id ? { ...c, isActive: next } : c)),
    );
    await adminUpdateCouponAction(cpn.id, { isActive: next });
    router.refresh();
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const cleanCode = code.trim().toUpperCase();
    const val = parseFloat(discountValue);
    const min = parseFloat(minSubtotal) || 0;
    const limit = usageLimit.trim() ? parseInt(usageLimit, 10) : null;

    if (!/^[A-Z0-9-]{3,20}$/.test(cleanCode)) {
      setError("Coupon code must be 3–20 alphanumeric uppercase characters.");
      return;
    }
    if (isNaN(val) || val <= 0 || (discountType === "percent" && val > 100)) {
      setError("Discount value must be positive (max 100% for percent discounts).");
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      if (dialogMode === "create") {
        const res = await adminCreateCouponAction({
          code: cleanCode,
          discountType,
          discountValue: val,
          minSubtotal: min,
          usageLimit: limit,
          startsAt: new Date().toISOString(),
          expiresAt: new Date(Date.now() + 60 * 86400 * 1000).toISOString(),
          isActive,
        });

        if (!res.ok) {
          setError(res.error);
          return;
        }

        setCoupons((prev) => [res.coupon, ...prev]);
        setIsDialogOpen(false);
      } else if (selectedId) {
        const res = await adminUpdateCouponAction(selectedId, {
          code: cleanCode,
          discountType,
          discountValue: val,
          minSubtotal: min,
          usageLimit: limit,
          isActive,
        });

        if (!res.ok) {
          setError(res.error);
          return;
        }

        setCoupons((prev) =>
          prev.map((c) => (c.id === selectedId ? res.coupon : c)),
        );
        setIsDialogOpen(false);
      }
      router.refresh();
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button
          type="button"
          onClick={handleOpenCreate}
          className="h-9 gap-1.5 rounded-xl px-4 text-xs font-semibold shadow-md shadow-primary/20"
        >
          <Plus className="size-3.5" />
          Create Coupon
        </Button>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-border bg-card">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-border/80 bg-secondary/30 text-[11px] font-semibold uppercase tracking-[0.1em] text-muted-foreground">
            <tr>
              <th scope="col" className="py-3.5 pl-6 pr-4">
                Code
              </th>
              <th scope="col" className="py-3.5 px-4">
                Discount
              </th>
              <th scope="col" className="py-3.5 px-4">
                Min. Subtotal
              </th>
              <th scope="col" className="py-3.5 px-4">
                Redemptions
              </th>
              <th scope="col" className="py-3.5 px-4">
                Status
              </th>
              <th scope="col" className="py-3.5 pl-4 pr-6 text-right">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/40">
            {coupons.map((cpn) => {
              const isExhausted =
                cpn.usageLimit !== null && cpn.usedCount >= cpn.usageLimit;
              const isExpired = cpn.expiresAt < MOCK_CURRENT_DATE;

              return (
                <tr
                  key={cpn.id}
                  className="group transition hover:bg-secondary/40 font-mono"
                >
                  <td className="py-3.5 pl-6 pr-4">
                    <span className="flex items-center gap-1.5 font-bold text-foreground">
                      <Tag className="size-3 text-primary" />
                      {cpn.code}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 font-semibold text-info">
                    {cpn.discountType === "percent"
                      ? `${cpn.discountValue}%`
                      : formatUsd(cpn.discountValue)}
                  </td>
                  <td className="py-3.5 px-4 text-muted-foreground">
                    {formatUsd(cpn.minSubtotal)}
                  </td>
                  <td className="py-3.5 px-4 text-muted-foreground">
                    <span className="text-foreground font-semibold">
                      {cpn.usedCount}
                    </span>
                    {cpn.usageLimit ? ` / ${cpn.usageLimit}` : " (unlimited)"}
                  </td>
                  <td className="py-3.5 px-4 font-sans">
                    {isExhausted ? (
                      <span className="rounded-full border border-warning/40 bg-warning/10 px-2 py-0.5 text-[10px] font-medium text-warning">
                        Exhausted
                      </span>
                    ) : isExpired ? (
                      <span className="rounded-full border border-border bg-muted/60 px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
                        Expired
                      </span>
                    ) : cpn.isActive ? (
                      <span className="rounded-full border border-success/40 bg-success/10 px-2 py-0.5 text-[10px] font-medium text-success">
                        Active
                      </span>
                    ) : (
                      <span className="rounded-full border border-border bg-muted/60 px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
                        Disabled
                      </span>
                    )}
                  </td>
                  <td className="py-3.5 pl-4 pr-6 text-right font-sans">
                    <div className="flex items-center justify-end gap-2">
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => handleToggleActive(cpn)}
                        className="h-7 text-xs text-muted-foreground hover:text-foreground"
                      >
                        {cpn.isActive ? "Deactivate" : "Activate"}
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => handleOpenEdit(cpn)}
                        className="h-7 gap-1 rounded-lg text-xs"
                      >
                        <Edit className="size-3" />
                        Edit
                      </Button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-md bg-card border-border">
          <form onSubmit={handleSubmit}>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2 font-heading text-base font-bold text-foreground">
                <Tag className="size-4 text-primary" />
                {dialogMode === "create" ? "Create Promo Coupon" : "Edit Coupon"}
              </DialogTitle>
              <DialogDescription className="text-xs text-muted-foreground">
                Coupons discount the subtotal before the direct purchase fee is added.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-3.5 py-3">
              <div>
                <label className="text-xs font-medium text-foreground">
                  Coupon Code
                </label>
                <Input
                  value={code}
                  onChange={(e) => setCode(e.target.value.toUpperCase())}
                  placeholder="e.g. WELCOME10"
                  className="mt-1 h-9 font-mono uppercase focus-visible:border-primary"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-medium text-foreground">
                    Discount Type
                  </label>
                  <select
                    value={discountType}
                    onChange={(e) =>
                      setDiscountType(e.target.value as CouponType)
                    }
                    className="mt-1 h-9 w-full rounded-xl border border-border bg-secondary/50 px-3 text-xs text-foreground outline-none"
                  >
                    <option value="percent">Percentage (%)</option>
                    <option value="fixed">Fixed USD ($)</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-medium text-foreground">
                    Value
                  </label>
                  <Input
                    type="number"
                    step="0.01"
                    min="0.01"
                    value={discountValue}
                    onChange={(e) => setDiscountValue(e.target.value)}
                    className="mt-1 h-9 font-mono focus-visible:border-primary"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-medium text-foreground">
                    Min Subtotal ($)
                  </label>
                  <Input
                    type="number"
                    step="0.01"
                    min="0"
                    value={minSubtotal}
                    onChange={(e) => setMinSubtotal(e.target.value)}
                    className="mt-1 h-9 font-mono focus-visible:border-primary"
                  />
                </div>

                <div>
                  <label className="text-xs font-medium text-foreground">
                    Usage Limit (max uses)
                  </label>
                  <Input
                    type="number"
                    min="1"
                    value={usageLimit}
                    onChange={(e) => setUsageLimit(e.target.value)}
                    placeholder="Empty for unlimited"
                    className="mt-1 h-9 font-mono focus-visible:border-primary"
                  />
                </div>
              </div>

              {error ? (
                <div className="flex items-center gap-2 rounded-lg border border-danger/40 bg-danger/10 p-2.5 text-xs text-danger">
                  <AlertCircle className="size-4 shrink-0" />
                  <span>{error}</span>
                </div>
              ) : null}
            </div>

            <DialogFooter className="gap-2 sm:gap-0">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setIsDialogOpen(false)}
                className="text-xs"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                size="sm"
                disabled={isSubmitting}
                className="text-xs font-semibold"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="size-3.5 animate-spin" /> Saving...
                  </>
                ) : dialogMode === "create" ? (
                  "Create Coupon"
                ) : (
                  "Save Changes"
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
