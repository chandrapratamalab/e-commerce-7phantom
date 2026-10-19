import { Suspense } from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import { ProductTable } from "@/components/admin/product-table";
import { Skeleton } from "@/components/ui/skeleton";
import { buttonVariants } from "@/components/ui/button";
import { getAllProductsAdmin, getCategories } from "@/lib/data";

async function ProductsTableContent() {
  const [products, categories] = await Promise.all([
    getAllProductsAdmin(),
    getCategories(),
  ]);

  return <ProductTable products={products} categories={categories} />;
}

export default function AdminProductsPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Products & Inventory
          </h1>
          <p className="mt-1 text-xs text-muted-foreground">
            Manage your digital keys, in-game assets, boosting services, and stock levels.
          </p>
        </div>

        <Link
          href="/admin/products/new"
          className={buttonVariants({
            size: "sm",
            className:
              "h-10 gap-1.5 rounded-xl px-4 text-xs font-semibold shadow-md shadow-primary/20",
          })}
        >
          <Plus className="size-4" />
          Add New Product
        </Link>
      </div>

      <Suspense
        fallback={
          <div className="space-y-4">
            <Skeleton className="h-14 w-full rounded-2xl bg-card" />
            <Skeleton className="h-96 w-full rounded-2xl bg-card" />
          </div>
        }
      >
        <ProductsTableContent />
      </Suspense>
    </div>
  );
}
