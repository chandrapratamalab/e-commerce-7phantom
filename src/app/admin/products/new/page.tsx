import { Suspense } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { ProductForm } from "@/components/admin/product-form";
import { Skeleton } from "@/components/ui/skeleton";
import {
  getCategories,
  getProductCategoryDefs,
  getSubCategories,
} from "@/lib/data";

async function NewProductContent() {
  const [categories, subCategories, productCategoryDefs] = await Promise.all([
    getCategories(),
    getSubCategories(),
    getProductCategoryDefs(),
  ]);

  return (
    <ProductForm
      mode="create"
      categories={categories}
      subCategories={subCategories}
      productCategoryDefs={productCategoryDefs}
    />
  );
}

export default function AdminNewProductPage() {
  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/admin/products"
          className="inline-flex items-center gap-1.5 text-xs text-muted-foreground transition hover:text-foreground"
        >
          <ArrowLeft className="size-3.5" />
          Back to Products
        </Link>
        <h1 className="mt-2 font-heading text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Create New Product
        </h1>
        <p className="mt-1 text-xs text-muted-foreground">
          Configure a new digital key drop, in-game item, currency package, or manual service.
        </p>
      </div>

      <Suspense
        fallback={
          <div className="space-y-6">
            <Skeleton className="h-64 w-full rounded-2xl bg-card" />
            <Skeleton className="h-64 w-full rounded-2xl bg-card" />
          </div>
        }
      >
        <NewProductContent />
      </Suspense>
    </div>
  );
}
