import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Boxes } from "lucide-react";
import { StockBatchUpload } from "@/components/admin/stock-batch-upload";
import { StockItemsTable } from "@/components/admin/stock-items-table";
import { Skeleton } from "@/components/ui/skeleton";
import { adminGetStock, getProductById } from "@/lib/data";

interface AdminStockPageProps {
  params: Promise<{
    id: string;
  }>;
}

async function StockContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [product, stockData] = await Promise.all([
    getProductById(id),
    adminGetStock(id),
  ]);

  if (!product) {
    notFound();
  }

  const { batches, items } = stockData;
  const availableCount = items.filter((i) => i.status === "available").length;
  const deliveredCount = items.filter((i) => i.status === "delivered").length;
  const effectiveAvailable =
    product.stockAvailable !== null ? product.stockAvailable : availableCount;

  return (
    <div className="space-y-8">
      <div>
        <Link
          href={`/admin/products/${id}`}
          className="inline-flex items-center gap-1.5 text-xs text-muted-foreground transition hover:text-foreground"
        >
          <ArrowLeft className="size-3.5" />
          Back to Product Details
        </Link>
      </div>

      <div>
        <h1 className="font-heading text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Stock Management: {product.name}
        </h1>
        <p className="mt-1 text-xs text-muted-foreground">
          Import new batches of game keys, inspect allocation queues, and audit inventory.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-border bg-card p-5">
          <p className="text-xs font-semibold uppercase tracking-[0.1em] text-muted-foreground">
            Available in Stock
          </p>
          <p className="mt-2 font-mono text-3xl font-bold tabular-nums text-foreground">
            {product.stockAvailable === null ? "∞" : effectiveAvailable}
          </p>
          <p className="mt-1 text-[11px] text-success">
            {product.stockAvailable === null
              ? "Unlimited / On-demand supply"
              : product.deliveryMethod === "auto"
                ? "Ready for instant delivery"
                : "On-hand units for dispatch"}
          </p>
        </div>

        <div className="rounded-2xl border border-border bg-card p-5">
          <p className="text-xs font-semibold uppercase tracking-[0.1em] text-muted-foreground">
            Delivered to Buyers
          </p>
          <p className="mt-2 font-mono text-3xl font-bold tabular-nums text-foreground">
            {deliveredCount}
          </p>
          <p className="mt-1 text-[11px] text-muted-foreground">Fulfilled orders</p>
        </div>

        <div className="rounded-2xl border border-border bg-card p-5">
          <p className="text-xs font-semibold uppercase tracking-[0.1em] text-muted-foreground">
            Total Batches Imported
          </p>
          <p className="mt-2 font-mono text-3xl font-bold tabular-nums text-foreground">
            {batches.length}
          </p>
          <p className="mt-1 text-[11px] text-info">Immutable batch history</p>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card p-4">
        <div className="flex items-center gap-3">
          <div className="flex size-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <Boxes className="size-4" />
          </div>
          <div>
            <p className="text-xs font-semibold text-foreground">
              Inventory On-Hand Tracking:{" "}
              <span className="font-mono text-primary">
                {product.stockAvailable === null ? "Unlimited" : `${effectiveAvailable} units`}
              </span>
            </p>
            <p className="text-[11px] text-muted-foreground">
              Applicable across all categories (in-game items, accounts, topups, currency, codes).
            </p>
          </div>
        </div>
        <Link
          href={`/admin/products/${product.id}`}
          className="rounded-xl border border-border bg-secondary px-3 py-1.5 text-xs font-medium text-foreground hover:bg-secondary/80 transition"
        >
          Adjust Stock Count
        </Link>
      </div>

      <StockBatchUpload productId={product.id} />

      {batches.length > 0 ? (
        <div className="rounded-2xl border border-border bg-card p-6">
          <h3 className="font-heading text-base font-semibold text-foreground">
            Imported Batch History
          </h3>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-border/80 text-[11px] uppercase tracking-wider text-muted-foreground">
                <tr>
                  <th className="pb-2">Batch ID</th>
                  <th className="pb-2">File Name</th>
                  <th className="pb-2">Count</th>
                  <th className="pb-2">Imported By</th>
                  <th className="pb-2 text-right">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/40 font-mono">
                {batches.map((b) => (
                  <tr key={b.id} className="text-foreground">
                    <td className="py-2.5 font-bold text-primary">{b.id}</td>
                    <td className="py-2.5">{b.filename}</td>
                    <td className="py-2.5">{b.totalCount} keys</td>
                    <td className="py-2.5 text-muted-foreground">{b.importedBy}</td>
                    <td className="py-2.5 text-right text-muted-foreground">
                      {new Date(b.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}

      <div className="space-y-4">
        <div>
          <h3 className="font-heading text-base font-semibold text-foreground">
            Allocated Inventory Items ({items.length})
          </h3>
          <p className="text-xs text-muted-foreground">
            Keys are masked by default. Reveal operations are logged to the audit trail.
          </p>
        </div>

        {items.length === 0 ? (
          <div className="rounded-2xl border border-border bg-card p-12 text-center text-xs text-muted-foreground">
            No stock items currently loaded. Use the uploader above to import a batch.
          </div>
        ) : (
          <StockItemsTable items={items} />
        )}
      </div>
    </div>
  );
}

export default function AdminStockPage({ params }: AdminStockPageProps) {
  return (
    <div className="space-y-6">
      <Suspense
        fallback={
          <div className="space-y-6">
            <Skeleton className="h-4 w-32 bg-card" />
            <Skeleton className="h-10 w-48 bg-card" />
            <div className="grid gap-4 sm:grid-cols-3">
              <Skeleton className="h-24 bg-card" />
              <Skeleton className="h-24 bg-card" />
              <Skeleton className="h-24 bg-card" />
            </div>
            <Skeleton className="h-48 bg-card" />
          </div>
        }
      >
        <StockContent params={params} />
      </Suspense>
    </div>
  );
}
