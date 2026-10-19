"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  Boxes,
  Check,
  FolderTree,
  Infinity,
  Loader2,
  Minus,
  Plus,
  Sparkles,
  Trash2,
} from "lucide-react";
import {
  adminCreateProductAction,
  adminDeleteProductAction,
  adminUpdateProductAction,
} from "@/actions/admin";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type {
  Category,
  DeliveryMethod,
  Product,
  ProductCategoryDef,
  ProductType,
  SubCategory,
} from "@/lib/data/types";

interface ProductFormProps {
  mode: "create" | "edit";
  initialProduct?: Product;
  categories: Category[];
  subCategories?: SubCategory[];
  productCategoryDefs?: ProductCategoryDef[];
}

export function ProductForm({
  mode,
  initialProduct,
  categories,
  subCategories = [],
  productCategoryDefs = [],
}: ProductFormProps) {
  const router = useRouter();

  const [name, setName] = useState(initialProduct?.name ?? "");
  const [slug, setSlug] = useState(initialProduct?.slug ?? "");
  const [categoryId, setCategoryId] = useState(
    initialProduct?.categoryId ?? categories[0]?.id ?? "",
  );
  const [subCategoryId, setSubCategoryId] = useState(
    initialProduct?.subCategoryId ?? subCategories[0]?.id ?? "",
  );
  const [productCategoryType, setProductCategoryType] = useState<string>(
    initialProduct?.productCategoryType ??
      productCategoryDefs[0]?.slug ??
      "items",
  );

  const [productType, setProductType] = useState<ProductType>(
    initialProduct?.productType ?? "goods",
  );
  const [deliveryMethod, setDeliveryMethod] = useState<DeliveryMethod>(
    initialProduct?.deliveryMethod ?? "auto",
  );
  const [priceUsd, setPriceUsd] = useState(
    initialProduct?.priceUsd?.toString() ?? "19.99",
  );
  const [description, setDescription] = useState(
    initialProduct?.description ?? "",
  );
  const [showStock, setShowStock] = useState(
    initialProduct?.showStock ?? true,
  );
  const [isActive, setIsActive] = useState(initialProduct?.isActive ?? true);

  // Stock allocation policy & inventory count
  const [stockPolicy, setStockPolicy] = useState<"tracked" | "unlimited">(
    initialProduct?.stockAvailable === null ? "unlimited" : "tracked",
  );
  const [stockCount, setStockCount] = useState<string>(
    initialProduct?.stockAvailable !== null &&
      initialProduct?.stockAvailable !== undefined
      ? String(initialProduct.stockAvailable)
      : "15",
  );

  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const parsedStock = Math.max(0, parseInt(stockCount, 10) || 0);

  function handleNameChange(val: string) {
    setName(val);
    if (mode === "create") {
      const generated = val
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");
      setSlug(generated);
    }
  }

  // Handle classification change: auto-suggest delivery rail, product type & stock policy
  function handleClassificationChange(typeSlug: string) {
    setProductCategoryType(typeSlug);
    const def = productCategoryDefs.find((d) => d.slug === typeSlug);
    if (def) {
      setDeliveryMethod(def.defaultDeliveryMethod);
      setProductType(def.defaultProductType);
      if (mode === "create" && def.defaultProductType === "service") {
        setStockPolicy("unlimited");
      }
    }
  }

  // Smart title suggestion helper: "[Item Name] [Game Name]"
  function handleSuggestTitle() {
    const activeSub = subCategories.find((s) => s.id === subCategoryId);
    if (!activeSub) return;
    const gameName = activeSub.name;

    const trimmed = name.trim();
    if (!trimmed) {
      setName(`Item ${gameName}`);
      handleNameChange(`Item ${gameName}`);
      return;
    }

    if (!trimmed.toLowerCase().includes(gameName.toLowerCase())) {
      const formatted = `${trimmed} ${gameName}`;
      setName(formatted);
      handleNameChange(formatted);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (isSaving) return;

    const trimmedName = name.trim();
    const trimmedSlug = slug.trim().toLowerCase();
    const parsedPrice = parseFloat(priceUsd);

    if (trimmedName.length < 3 || trimmedName.length > 80) {
      setError("Product name must be between 3 and 80 characters.");
      return;
    }
    if (!/^[a-z0-9-]+$/.test(trimmedSlug)) {
      setError("Slug may only contain lowercase letters, numbers, and hyphens.");
      return;
    }
    if (isNaN(parsedPrice) || parsedPrice <= 0) {
      setError("Price must be a valid positive number.");
      return;
    }
    if (description.trim().length < 15) {
      setError("Description must be at least 15 characters.");
      return;
    }

    const parsedStockNum = parseInt(stockCount, 10);
    if (stockPolicy === "tracked" && (isNaN(parsedStockNum) || parsedStockNum < 0)) {
      setError("Stock quantity must be a valid non-negative number.");
      return;
    }

    const finalStockAvailable =
      stockPolicy === "unlimited" ? null : Math.max(0, parsedStockNum);

    setIsSaving(true);
    setError(null);

    const selectedSub = subCategories.find((s) => s.id === subCategoryId);

    try {
      if (mode === "create") {
        const res = await adminCreateProductAction({
          name: trimmedName,
          slug: trimmedSlug,
          categoryId,
          subCategoryId: subCategoryId || undefined,
          productCategoryType: productCategoryType || undefined,
          gameName: selectedSub?.name,
          productType,
          deliveryMethod,
          priceUsd: parsedPrice,
          description: description.trim(),
          mediaUrls: [`/mock/products/${trimmedSlug}.svg`],
          showStock,
          stockAvailable: finalStockAvailable,
          isActive,
        });

        if (!res.ok) {
          setError(res.error);
          setIsSaving(false);
          return;
        }

        router.push("/admin/products");
      } else if (initialProduct) {
        const res = await adminUpdateProductAction(initialProduct.id, {
          name: trimmedName,
          slug: trimmedSlug,
          categoryId,
          subCategoryId: subCategoryId || undefined,
          productCategoryType: productCategoryType || undefined,
          gameName: selectedSub?.name,
          productType,
          deliveryMethod,
          priceUsd: parsedPrice,
          description: description.trim(),
          showStock,
          stockAvailable: finalStockAvailable,
          isActive,
        });

        if (!res.ok) {
          setError(res.error);
          setIsSaving(false);
          return;
        }

        router.push("/admin/products");
      }
    } catch {
      setError("Failed to save product.");
      setIsSaving(false);
    }
  }

  async function handleDelete() {
    if (!initialProduct || isDeleting) return;
    if (
      !confirm(`Are you sure you want to deactivate "${initialProduct.name}"?`)
    ) {
      return;
    }

    setIsDeleting(true);
    try {
      await adminDeleteProductAction(initialProduct.id);
      router.push("/admin/products");
    } finally {
      setIsDeleting(false);
    }
  }

  // Active taxonomy references
  const selectedCategory = categories.find((c) => c.id === categoryId);
  const selectedSubCategory = subCategories.find((s) => s.id === subCategoryId);
  const selectedProductDef = productCategoryDefs.find(
    (d) => d.slug === productCategoryType,
  );

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      <div className="grid gap-8 lg:grid-cols-[1.5fr_1fr]">
        {/* Left Column: Form Fields */}
        <div className="space-y-6">
          {/* Section 1: Taxonomy & Classification */}
          <div className="rounded-2xl border border-border bg-card p-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-heading text-base font-semibold text-foreground">
                  Catalog Taxonomy & Hierarchy
                </h3>
                <p className="text-xs text-muted-foreground">
                  Assign to department, game universe, and deliverable format.
                </p>
              </div>
              <Link
                href="/admin/categories"
                target="_blank"
                className="inline-flex items-center gap-1 text-[11px] text-primary hover:underline"
              >
                <FolderTree className="size-3" />
                Manage Taxonomy
              </Link>
            </div>

            <div className="mt-5 grid gap-4 sm:grid-cols-3">
              {/* 1. Main Category */}
              <div>
                <label className="text-xs font-medium text-foreground">
                  1. Kategori (Main)
                </label>
                <select
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="mt-1.5 h-10 w-full rounded-xl border border-border bg-secondary/50 px-3 text-xs font-medium text-foreground outline-none focus:ring-1 focus:ring-primary"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
                <p className="mt-1 text-[11px] text-muted-foreground">
                  e.g. ITEMS, TOPUPS, CURRENCY
                </p>
              </div>

              {/* 2. Sub-Category / Game */}
              <div>
                <label className="text-xs font-medium text-foreground">
                  2. Sub-Kategori (Game)
                </label>
                <select
                  value={subCategoryId}
                  onChange={(e) => setSubCategoryId(e.target.value)}
                  className="mt-1.5 h-10 w-full rounded-xl border border-border bg-secondary/50 px-3 text-xs font-medium text-foreground outline-none focus:ring-1 focus:ring-primary"
                >
                  {subCategories.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
                <p className="mt-1 text-[11px] text-muted-foreground">
                  e.g. Murder Mystery 2, Valorant
                </p>
              </div>

              {/* 3. Product Classification */}
              <div>
                <label className="text-xs font-medium text-foreground">
                  3. Kategori Produk (Type)
                </label>
                <select
                  value={productCategoryType}
                  onChange={(e) => handleClassificationChange(e.target.value)}
                  className="mt-1.5 h-10 w-full rounded-xl border border-border bg-secondary/50 px-3 text-xs font-medium text-foreground outline-none focus:ring-1 focus:ring-primary"
                >
                  {productCategoryDefs.map((d) => (
                    <option key={d.id} value={d.slug}>
                      {d.name} ({d.slug})
                    </option>
                  ))}
                </select>
                <p className="mt-1 text-[11px] text-muted-foreground">
                  e.g. items, account, boosting, topup
                </p>
              </div>
            </div>
          </div>

          {/* Section 2: Product Name & Listing Details */}
          <div className="rounded-2xl border border-border bg-card p-6">
            <h3 className="font-heading text-base font-semibold text-foreground">
              Product Listing Details
            </h3>
            <p className="text-xs text-muted-foreground">
              Core title, slug identifier, and customer-facing description.
            </p>

            <div className="mt-4 space-y-4">
              <div>
                <div className="flex items-center justify-between">
                  <label className="text-xs font-medium text-foreground">
                    Nama Item / Product Name <span className="text-danger">*</span>
                  </label>
                  {selectedSubCategory && (
                    <button
                      type="button"
                      onClick={handleSuggestTitle}
                      className="inline-flex items-center gap-1 font-mono text-[11px] text-primary hover:underline"
                    >
                      <Sparkles className="size-3" />
                      Suggest: &quot;{selectedSubCategory.name}&quot; format
                    </button>
                  )}
                </div>
                <Input
                  value={name}
                  onChange={(e) => handleNameChange(e.target.value)}
                  placeholder="e.g. Harvester Murder Mystery 2"
                  className="mt-1.5 h-10 rounded-xl border-border bg-secondary/50 text-sm focus-visible:border-primary"
                  required
                />
              </div>

              <div>
                <label className="text-xs font-medium text-foreground">
                  URL Slug
                </label>
                <div className="mt-1.5 flex items-center rounded-xl border border-border bg-secondary/50 px-3">
                  <span className="font-mono text-xs text-muted-foreground">
                    /products/
                  </span>
                  <input
                    value={slug}
                    onChange={(e) => setSlug(e.target.value.toLowerCase())}
                    placeholder="harvester-murder-mystery-2"
                    className="h-10 w-full bg-transparent pl-1 font-mono text-xs text-foreground outline-none"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-medium text-foreground">
                  Description
                </label>
                <Textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={4}
                  placeholder="Describe what the buyer receives, tier/rarity, trade method, platform requirements..."
                  className="mt-1.5 rounded-xl border-border bg-secondary/50 text-xs leading-relaxed focus-visible:border-primary"
                  required
                />
              </div>
            </div>
          </div>

          {/* Section 3: Pricing & Delivery Rail */}
          <div className="rounded-2xl border border-border bg-card p-6">
            <h3 className="font-heading text-base font-semibold text-foreground">
              Pricing & Delivery Execution
            </h3>
            <p className="text-xs text-muted-foreground">
              Set the base USD price and configure automated or operator fulfillment.
            </p>

            <div className="mt-4 grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-medium text-foreground">
                  Base Price (USD) <span className="text-danger">*</span>
                </label>
                <div className="relative mt-1.5">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 font-mono text-sm text-muted-foreground">
                    $
                  </span>
                  <Input
                    type="number"
                    step="0.01"
                    min="0.01"
                    value={priceUsd}
                    onChange={(e) => setPriceUsd(e.target.value)}
                    placeholder="14.99"
                    className="h-10 rounded-xl border-border bg-secondary/50 pl-8 font-mono text-sm font-semibold tabular-nums focus-visible:border-primary"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-medium text-foreground">
                  Delivery Rail
                </label>
                <select
                  value={deliveryMethod}
                  onChange={(e) =>
                    setDeliveryMethod(e.target.value as DeliveryMethod)
                  }
                  className="mt-1.5 h-10 w-full rounded-xl border border-border bg-secondary/50 px-3 text-xs text-foreground outline-none"
                >
                  <option value="auto">Auto (Instant Key / Voucher Code)</option>
                  <option value="manual">Manual (Operator Trade / Service)</option>
                </select>
              </div>
            </div>

            <div className="mt-4">
              <label className="text-xs font-medium text-foreground">
                Listing Nature
              </label>
              <select
                value={productType}
                onChange={(e) => setProductType(e.target.value as ProductType)}
                className="mt-1.5 h-10 w-full rounded-xl border border-border bg-secondary/50 px-3 text-xs text-foreground outline-none"
              >
                <option value="goods">Goods (Digital Item, Code, Account)</option>
                <option value="service">Service (Boosting, Coaching, Pilot)</option>
              </select>
            </div>

            <div className="mt-6 border-t border-border/80 pt-4">
              <label className="flex items-center justify-between cursor-pointer">
                <div>
                  <p className="text-xs font-medium text-foreground">
                    Listing Visibility (Active)
                  </p>
                  <p className="text-[11px] text-muted-foreground">
                    When active, product is indexed in the catalog and open for orders.
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="size-4 accent-primary"
                />
              </label>
            </div>
          </div>

          {/* Section 4: Inventory & Stock Allocation */}
          <div className="rounded-2xl border border-border bg-card p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="font-heading text-base font-semibold text-foreground">
                  Inventory & Stock Allocation
                </h3>
                <p className="text-xs text-muted-foreground">
                  Set on-hand stock for in-game items, accounts, currency packs, or serialized keys.
                </p>
              </div>

              {stockPolicy === "unlimited" ? (
                <Badge
                  variant="outline"
                  className="border-info/40 bg-info/5 text-info text-[11px] font-mono"
                >
                  <Infinity className="mr-1 size-3" />
                  Unlimited / On-Demand
                </Badge>
              ) : parsedStock === 0 ? (
                <Badge
                  variant="outline"
                  className="border-danger/40 bg-danger/5 text-danger text-[11px] font-mono"
                >
                  Out of Stock (0)
                </Badge>
              ) : parsedStock <= 5 ? (
                <Badge
                  variant="outline"
                  className="border-warning/40 bg-warning/5 text-warning text-[11px] font-mono"
                >
                  Low Stock ({parsedStock})
                </Badge>
              ) : (
                <Badge
                  variant="outline"
                  className="border-success/40 bg-success/5 text-success text-[11px] font-mono"
                >
                  In Stock ({parsedStock} units)
                </Badge>
              )}
            </div>

            {/* Mode Selector */}
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setStockPolicy("tracked")}
                className={`flex flex-col items-start rounded-xl border p-3.5 text-left transition ${
                  stockPolicy === "tracked"
                    ? "border-primary bg-primary/10 shadow-sm"
                    : "border-border bg-secondary/40 hover:border-border/80 hover:bg-secondary/60"
                }`}
              >
                <div className="flex items-center gap-2">
                  <div
                    className={`flex size-6 items-center justify-center rounded-lg ${
                      stockPolicy === "tracked"
                        ? "bg-primary text-primary-foreground"
                        : "bg-secondary text-muted-foreground"
                    }`}
                  >
                    <Boxes className="size-3.5" />
                  </div>
                  <span className="text-xs font-semibold text-foreground">
                    Tracked Quantity (On-Hand)
                  </span>
                </div>
                <p className="mt-1.5 text-[11px] leading-relaxed text-muted-foreground">
                  Decrements on purchase. Required for in-game items (e.g. MM2 Harvester), skins, accounts, or limited keys.
                </p>
              </button>

              <button
                type="button"
                onClick={() => setStockPolicy("unlimited")}
                className={`flex flex-col items-start rounded-xl border p-3.5 text-left transition ${
                  stockPolicy === "unlimited"
                    ? "border-info bg-info/10 shadow-sm"
                    : "border-border bg-secondary/40 hover:border-border/80 hover:bg-secondary/60"
                }`}
              >
                <div className="flex items-center gap-2">
                  <div
                    className={`flex size-6 items-center justify-center rounded-lg ${
                      stockPolicy === "unlimited"
                        ? "bg-info text-info-foreground"
                        : "bg-secondary text-muted-foreground"
                    }`}
                  >
                    <Infinity className="size-3.5" />
                  </div>
                  <span className="text-xs font-semibold text-foreground">
                    Unlimited / Made-to-Order
                  </span>
                </div>
                <p className="mt-1.5 text-[11px] leading-relaxed text-muted-foreground">
                  Always available. Best for boosting, pilot services, or on-demand top-ups without unit limits.
                </p>
              </button>
            </div>

            {/* Quantity Input when Tracked */}
            {stockPolicy === "tracked" && (
              <div className="mt-5 space-y-4 rounded-xl border border-border/80 bg-secondary/20 p-4">
                <div>
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-medium text-foreground">
                      Jumlah Stok Awal / Available Stock Units <span className="text-danger">*</span>
                    </label>
                    <span className="font-mono text-[11px] text-muted-foreground">
                      Current: <strong className="text-foreground">{parsedStock}</strong> units
                    </span>
                  </div>

                  <div className="mt-2 flex items-center">
                    <button
                      type="button"
                      onClick={() =>
                        setStockCount(String(Math.max(0, parsedStock - 1)))
                      }
                      className="flex h-11 w-11 items-center justify-center rounded-l-xl border border-r-0 border-border bg-secondary/80 text-foreground transition hover:bg-secondary active:scale-95"
                      aria-label="Decrease stock"
                    >
                      <Minus className="size-4" />
                    </button>
                    <Input
                      type="number"
                      min="0"
                      step="1"
                      value={stockCount}
                      onChange={(e) => setStockCount(e.target.value)}
                      placeholder="0"
                      className="h-11 rounded-none border-border bg-secondary/50 text-center font-mono text-base font-bold tabular-nums text-foreground focus-visible:border-primary"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setStockCount(String(parsedStock + 1))}
                      className="flex h-11 w-11 items-center justify-center rounded-r-xl border border-l-0 border-border bg-secondary/80 text-foreground transition hover:bg-secondary active:scale-95"
                      aria-label="Increase stock"
                    >
                      <Plus className="size-4" />
                    </button>
                  </div>

                  {/* Preset increments */}
                  <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                    <span className="text-[11px] text-muted-foreground mr-1">Quick Add:</span>
                    {[5, 10, 25, 50, 100].map((delta) => (
                      <button
                        key={delta}
                        type="button"
                        onClick={() => setStockCount(String(parsedStock + delta))}
                        className="rounded-lg border border-border bg-secondary/60 px-2.5 py-1 font-mono text-[11px] font-medium text-foreground hover:border-primary/50 hover:bg-secondary transition active:scale-95"
                      >
                        +{delta}
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => setStockCount("0")}
                      className="rounded-lg border border-border bg-secondary/40 px-2.5 py-1 font-mono text-[11px] text-muted-foreground hover:border-danger/40 hover:text-danger transition active:scale-95"
                    >
                      Reset (0)
                    </button>
                  </div>
                </div>

                {/* Status explanation */}
                <div
                  className={`rounded-xl border p-3 text-xs ${
                    parsedStock === 0
                      ? "border-danger/30 bg-danger/10 text-danger"
                      : parsedStock <= 5
                        ? "border-warning/30 bg-warning/10 text-warning"
                        : "border-success/30 bg-success/10 text-success"
                  }`}
                >
                  {parsedStock === 0 ? (
                    <div className="flex items-center gap-2">
                      <AlertCircle className="size-4 shrink-0" />
                      <span>
                        Out of stock. Storefront will mark this product as <strong>Sold out</strong> and prevent checkouts.
                      </span>
                    </div>
                  ) : parsedStock <= 5 ? (
                    <div className="flex items-center gap-2">
                      <AlertCircle className="size-4 shrink-0" />
                      <span>
                        Low stock warning. Storefront will show <strong>&quot;Only {parsedStock} left&quot;</strong> badge.
                      </span>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      <Check className="size-4 shrink-0" />
                      <span>
                        In stock. Buyers can purchase up to <strong>{parsedStock}</strong> units with atomic checkout decrement.
                      </span>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Display Option: Show Stock Badge */}
            <div className="mt-5 border-t border-border/60 pt-4">
              <label className="flex items-center justify-between cursor-pointer">
                <div>
                  <p className="text-xs font-medium text-foreground">
                    Show Stock Badge on Storefront
                  </p>
                  <p className="text-[11px] text-muted-foreground">
                    Display stock quantity count on storefront product cards (e.g. &quot;Stock 15&quot; or &quot;Only 3 left&quot;).
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={showStock}
                  onChange={(e) => setShowStock(e.target.checked)}
                  className="size-4 accent-primary"
                />
              </label>
            </div>
          </div>
        </div>

        {/* Right Column: Taxonomy Preview & Stock Management */}
        <div className="space-y-6">
          {/* Live Hierarchy Card */}
          <div className="rounded-2xl border border-border bg-card p-6">
            <div className="flex items-center justify-between">
              <h4 className="font-heading text-sm font-semibold text-foreground">
                Catalog Preview
              </h4>
              <Badge
                variant="outline"
                className="border-primary/40 text-[11px] text-primary"
              >
                Live Preview
              </Badge>
            </div>

            <div className="mt-4 space-y-3 rounded-xl border border-border/60 bg-muted/20 p-4">
              <div>
                <p className="text-[11px] uppercase tracking-wider text-muted-foreground">
                  Storefront Breadcrumb
                </p>
                <div className="mt-1 flex flex-wrap items-center gap-1.5 font-sans text-xs text-foreground">
                  <span>Store</span>
                  <span className="text-muted-foreground">/</span>
                  <span className="font-medium text-primary">
                    {selectedCategory?.name ?? "Items"}
                  </span>
                  <span className="text-muted-foreground">/</span>
                  <span className="font-medium text-info">
                    {selectedSubCategory?.name ?? "Game"}
                  </span>
                  <span className="text-muted-foreground">/</span>
                  <span className="truncate max-w-[140px] text-muted-foreground">
                    {name || "Untitled Product"}
                  </span>
                </div>
              </div>

              <div className="border-t border-border/40 pt-3">
                <p className="text-[11px] uppercase tracking-wider text-muted-foreground">
                  Classification & Delivery
                </p>
                <div className="mt-1.5 flex flex-wrap gap-2">
                  <Badge
                    variant="outline"
                    className="border-border text-[11px]"
                  >
                    {selectedProductDef?.name ?? productCategoryType}
                  </Badge>
                  {deliveryMethod === "auto" ? (
                    <Badge
                      variant="outline"
                      className="border-success/30 text-success text-[11px]"
                    >
                      Instant Auto
                    </Badge>
                  ) : (
                    <Badge
                      variant="outline"
                      className="border-warning/30 text-warning text-[11px]"
                    >
                      Manual Queue
                    </Badge>
                  )}
                  {isActive ? (
                    <Badge
                      variant="outline"
                      className="border-success/30 text-success text-[11px]"
                    >
                      Active
                    </Badge>
                  ) : (
                    <Badge
                      variant="outline"
                      className="border-muted text-muted-foreground text-[11px]"
                    >
                      Draft
                    </Badge>
                  )}
                </div>
              </div>

              <div className="border-t border-border/40 pt-3">
                <p className="text-[11px] uppercase tracking-wider text-muted-foreground">
                  Inventory Availability
                </p>
                <div className="mt-1.5 flex flex-wrap items-center gap-2">
                  {stockPolicy === "unlimited" ? (
                    <Badge
                      variant="outline"
                      className="border-info/40 text-info text-[11px] font-mono"
                    >
                      ∞ Unlimited Stock
                    </Badge>
                  ) : parsedStock === 0 ? (
                    <Badge
                      variant="outline"
                      className="border-danger/40 text-danger text-[11px] font-mono"
                    >
                      Out of Stock (0)
                    </Badge>
                  ) : parsedStock <= 5 ? (
                    <Badge
                      variant="outline"
                      className="border-warning/40 text-warning text-[11px] font-mono"
                    >
                      Low Stock ({parsedStock})
                    </Badge>
                  ) : (
                    <Badge
                      variant="outline"
                      className="border-success/40 text-success text-[11px] font-mono"
                    >
                      {parsedStock} Units Available
                    </Badge>
                  )}
                  <span className="text-[11px] text-muted-foreground">
                    {showStock ? "(Badge shown on card)" : "(Badge hidden on card)"}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Manage Inventory Stock Link */}
          <div className="rounded-2xl border border-border bg-card p-6">
            <h4 className="font-heading text-sm font-semibold text-foreground">
              Inventory Stock
            </h4>
            <p className="mt-1 text-xs text-muted-foreground">
              {mode === "create" ? (
                <>
                  Initial batch allocation:{" "}
                  <strong className="font-mono text-foreground">
                    {stockPolicy === "unlimited" ? "Unlimited (Service)" : `${parsedStock} units`}
                  </strong>
                  . Stock records will be provisioned on save.
                </>
              ) : (
                <>
                  Current available units:{" "}
                  <strong className="font-mono text-foreground">
                    {stockPolicy === "unlimited" ? "Unlimited (Service)" : `${parsedStock} units`}
                  </strong>
                </>
              )}
            </p>
            {mode === "edit" && initialProduct && (
              <Link
                href={`/admin/products/${initialProduct.id}/stock`}
                className="mt-3 inline-flex items-center gap-1.5 rounded-xl border border-border bg-secondary px-3.5 py-2 text-xs font-medium text-foreground hover:bg-secondary/80 transition"
              >
                <Boxes className="size-3.5 text-primary" />
                Manage Stock Batches
              </Link>
            )}
          </div>

          {/* Danger Zone */}
          {mode === "edit" && initialProduct ? (
            <div className="rounded-2xl border border-danger/40 bg-danger/5 p-6">
              <h4 className="font-heading text-sm font-semibold text-danger">
                Danger Zone
              </h4>
              <p className="mt-1 text-xs text-muted-foreground">
                Hiding or removing this drop will immediately prevent buyers from
                initiating new orders. Existing historical orders will retain snapshots.
              </p>
              <Button
                type="button"
                variant="destructive"
                size="sm"
                disabled={isDeleting}
                onClick={handleDelete}
                className="mt-4 gap-1.5 rounded-xl text-xs font-semibold"
              >
                <Trash2 className="size-3.5" />
                {isDeleting ? "Deactivating..." : "Deactivate Product"}
              </Button>
            </div>
          ) : null}
        </div>
      </div>

      {error ? (
        <div className="flex items-center gap-2 rounded-xl border border-danger/40 bg-danger/10 p-3.5 text-xs text-danger">
          <AlertCircle className="size-4 shrink-0" />
          <span>{error}</span>
        </div>
      ) : null}

      {/* Sticky Save Bar */}
      <div className="sticky bottom-4 z-30 flex items-center justify-between rounded-2xl border border-border bg-card/95 p-4 shadow-2xl backdrop-blur-md">
        <Link
          href="/admin/products"
          className="text-xs text-muted-foreground hover:text-foreground"
        >
          Cancel
        </Link>
        <div className="flex items-center gap-3">
          <Button
            type="submit"
            disabled={isSaving}
            className="h-10 gap-2 rounded-xl px-5 text-xs font-semibold shadow-md shadow-primary/20"
          >
            {isSaving ? (
              <>
                <Loader2 className="size-3.5 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Check className="size-3.5" />
                {mode === "create" ? "Create Product" : "Save Changes"}
              </>
            )}
          </Button>
        </div>
      </div>
    </form>
  );
}
