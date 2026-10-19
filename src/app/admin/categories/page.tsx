import { Suspense } from "react";
import type { Metadata } from "next";
import { CategoriesManager } from "@/components/admin/categories-manager";
import { Skeleton } from "@/components/ui/skeleton";
import {
  getAllCategoriesAdmin,
  getAllProductCategoryDefsAdmin,
  getAllSubCategoriesAdmin,
} from "@/lib/data";

export const metadata: Metadata = {
  title: "Taxonomy & Catalog Architecture — Admin Portal",
  robots: {
    index: false,
    follow: false,
  },
};

async function CategoriesPageContent() {
  const [categories, subCategories, productDefs] = await Promise.all([
    getAllCategoriesAdmin(),
    getAllSubCategoriesAdmin(),
    getAllProductCategoryDefsAdmin(),
  ]);

  return (
    <CategoriesManager
      initialCategories={categories}
      initialSubCategories={subCategories}
      initialProductCategoryDefs={productDefs}
    />
  );
}

export default function AdminCategoriesPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-6">
          <Skeleton className="h-10 w-64 bg-card" />
          <Skeleton className="h-24 w-full rounded-2xl bg-card" />
          <Skeleton className="h-96 w-full rounded-2xl bg-card" />
        </div>
      }
    >
      <CategoriesPageContent />
    </Suspense>
  );
}
