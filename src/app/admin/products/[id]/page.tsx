import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { ProductForm } from "@/components/admin/product-form";
import { Skeleton } from "@/components/ui/skeleton";
import {
  getCategories,
  getProductById,
  getProductCategoryDefs,
  getSubCategories,
} from "@/lib/data";

interface AdminEditProductPageProps {
  params: Promise<{
    id: string;
  }>;
}

async function EditProductContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [product, categories, subCategories, productCategoryDefs] =
    await Promise.all([
      getProductById(id),
      getCategories(),
      getSubCategories(),
      getProductCategoryDefs(),
    ]);

  if (!product) {
    notFound();
  }

  return (
    <>
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Edit: {product.name}
          </h1>
          <p className="mt-1 font-mono text-xs text-muted-foreground">
            ID: {product.id} · Slug: {product.slug}
          </p>
        </div>

        <Link
          href={`/products/${product.slug}`}
          target="_blank"
          className="inline-flex items-center gap-1.5 text-xs text-primary hover:underline"
        >
          View on storefront
          <ExternalLink className="size-3.5" />
        </Link>
      </div>

      <ProductForm
        mode="edit"
        initialProduct={product}
        categories={categories}
        subCategories={subCategories}
        productCategoryDefs={productCategoryDefs}
      />
    </>
  );
}

export default function AdminEditProductPage({
  params,
}: AdminEditProductPageProps) {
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
      </div>

      <Suspense
        fallback={
          <div className="space-y-6">
            <Skeleton className="h-10 w-48 bg-card" />
            <Skeleton className="h-96 w-full rounded-2xl bg-card" />
          </div>
        }
      >
        <EditProductContent params={params} />
      </Suspense>
    </div>
  );
}
