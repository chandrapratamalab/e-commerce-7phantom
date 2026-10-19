"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Boxes,
  Check,
  Copy,
  Edit,
  Search,
} from "lucide-react";
import { adminUpdateProductAction } from "@/actions/admin";
import { Input } from "@/components/ui/input";
import { formatUsd } from "@/lib/format";
import type { Category, DeliveryMethod, ProductWithCategory } from "@/lib/data/types";
import { cn } from "cn";

interface ProductTableProps {
  products: ProductWithCategory[];
  categories: Category[];
}

export function ProductTable({
  products: initialProducts,
  categories,
}: ProductTableProps) {
  const router = useRouter();
  const [products, setProducts] = useState(initialProducts);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [deliveryFilter, setDeliveryFilter] = useState<"all" | DeliveryMethod>("all");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "inactive">("all");
  const [copiedSlug, setCopiedSlug] = useState<string | null>(null);

  async function handleToggleActive(id: string, current: boolean) {
    const next = !current;
    // Optimistic update
    setProducts((prev) =>
      prev.map((p) => (p.id === id ? { ...p, isActive: next } : p)),
    );

    await adminUpdateProductAction(id, { isActive: next });
    router.refresh();
  }

  function handleCopySlug(slug: string) {
    navigator.clipboard.writeText(slug);
    setCopiedSlug(slug);
    setTimeout(() => setCopiedSlug(null), 2000);
  }

  const filtered = products.filter((p) => {
    if (search) {
      const q = search.toLowerCase();
      if (!p.name.toLowerCase().includes(q) && !p.slug.toLowerCase().includes(q)) {
        return false;
      }
    }
    if (categoryFilter !== "all" && p.categoryId !== categoryFilter) return false;
    if (deliveryFilter !== "all" && p.deliveryMethod !== deliveryFilter) return false;
    if (statusFilter === "active" && !p.isActive) return false;
    if (statusFilter === "inactive" && p.isActive) return false;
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
            placeholder="Search drops by name or slug..."
            className="h-9 rounded-xl border-border bg-secondary/50 pl-9 text-xs focus-visible:border-primary"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Category Filter */}
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="h-9 rounded-xl border border-border bg-secondary/60 px-3 text-xs text-foreground outline-none"
          >
            <option value="all">All Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>

          {/* Delivery Filter */}
          <select
            value={deliveryFilter}
            onChange={(e) =>
              setDeliveryFilter(e.target.value as "all" | DeliveryMethod)
            }
            className="h-9 rounded-xl border border-border bg-secondary/60 px-3 text-xs text-foreground outline-none"
          >
            <option value="all">All Delivery</option>
            <option value="auto">Auto Stock</option>
            <option value="manual">Manual</option>
          </select>

          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as "all" | "active" | "inactive")
            }
            className="h-9 rounded-xl border border-border bg-secondary/60 px-3 text-xs text-foreground outline-none"
          >
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-2xl border border-border bg-card">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-border/80 bg-secondary/30 text-[11px] font-semibold uppercase tracking-[0.1em] text-muted-foreground">
            <tr>
              <th scope="col" className="py-3.5 pl-6 pr-4">
                Product
              </th>
              <th scope="col" className="py-3.5 px-4">
                Category
              </th>
              <th scope="col" className="py-3.5 px-4 text-right">
                Price USD
              </th>
              <th scope="col" className="py-3.5 px-4">
                Delivery
              </th>
              <th scope="col" className="py-3.5 px-4 text-center">
                Stock
              </th>
              <th scope="col" className="py-3.5 px-4 text-center">
                Status
              </th>
              <th scope="col" className="py-3.5 pl-4 pr-6 text-right">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/40">
            {filtered.map((product) => {
              const isService = product.productType === "service";

              return (
                <tr
                  key={product.id}
                  className="group transition hover:bg-secondary/40"
                >
                  <td className="py-3.5 pl-6 pr-4">
                    <div className="flex items-center gap-3">
                      <div className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-border bg-secondary text-primary font-bold text-xs">
                        {product.name.slice(0, 2).toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <Link
                          href={`/admin/products/${product.id}`}
                          className="font-semibold text-foreground hover:text-primary truncate block"
                        >
                          {product.name}
                        </Link>
                        <div className="flex items-center gap-1.5 font-mono text-[11px] text-muted-foreground">
                          <span>{product.slug}</span>
                          <button
                            type="button"
                            onClick={() => handleCopySlug(product.slug)}
                            title="Copy slug"
                            className="hover:text-foreground"
                          >
                            {copiedSlug === product.slug ? (
                              <Check className="size-2.5 text-success" />
                            ) : (
                              <Copy className="size-2.5" />
                            )}
                          </button>
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="py-3.5 px-4 text-muted-foreground">
                    <div className="flex flex-col">
                      <span className="font-medium text-foreground">
                        {product.category?.name ?? "General"}
                      </span>
                      {product.gameName || product.subCategory?.name ? (
                        <span className="text-[11px] text-info font-sans">
                          {product.gameName || product.subCategory?.name}
                        </span>
                      ) : null}
                    </div>
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono font-semibold tabular-nums text-foreground">
                    {formatUsd(product.priceUsd)}
                  </td>
                  <td className="py-3.5 px-4">
                    <span
                      className={cn(
                        "rounded-md border px-2 py-0.5 font-mono text-[10px] uppercase font-medium",
                        product.deliveryMethod === "auto"
                          ? "border-success/30 bg-success/10 text-success"
                          : "border-warning/30 bg-warning/10 text-warning",
                      )}
                    >
                      {product.deliveryMethod}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-center font-mono">
                    {isService ? (
                      <span className="text-muted-foreground">Made to order</span>
                    ) : product.stockAvailable === 0 ? (
                      <span className="font-semibold text-danger">0 (Out)</span>
                    ) : (
                      <span className="tabular-nums font-semibold text-foreground">
                        {product.stockAvailable}
                      </span>
                    )}
                  </td>
                  <td className="py-3.5 px-4 text-center">
                    <button
                      type="button"
                      onClick={() =>
                        handleToggleActive(product.id, product.isActive)
                      }
                      className={cn(
                        "rounded-full px-2.5 py-0.5 text-[11px] font-medium transition",
                        product.isActive
                          ? "border border-success/30 bg-success/10 text-success"
                          : "border border-border bg-muted/60 text-muted-foreground",
                      )}
                    >
                      {product.isActive ? "Active" : "Hidden"}
                    </button>
                  </td>
                  <td className="py-3.5 pl-4 pr-6 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Link
                        href={`/admin/products/${product.id}/stock`}
                        className="inline-flex items-center gap-1 rounded-lg border border-border bg-secondary/80 px-2 py-1 text-[11px] text-muted-foreground hover:text-foreground"
                      >
                        <Boxes className="size-3" />
                        Stock
                      </Link>
                      <Link
                        href={`/admin/products/${product.id}`}
                        className="inline-flex items-center gap-1 rounded-lg border border-border bg-secondary/80 px-2 py-1 text-[11px] text-primary hover:bg-primary/10"
                      >
                        <Edit className="size-3" />
                        Edit
                      </Link>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
