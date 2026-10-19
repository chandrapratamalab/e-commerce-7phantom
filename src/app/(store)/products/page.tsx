import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Container } from "@/components/layout/container";
import { CatalogActiveFilters } from "@/components/store/catalog-active-filters";
import { CatalogFilters } from "@/components/store/catalog-filters";
import { CatalogPagination } from "@/components/store/catalog-pagination";
import { CatalogSearch } from "@/components/store/catalog-search";
import { CatalogSkeleton } from "@/components/store/catalog-skeleton";
import { CatalogSort } from "@/components/store/catalog-sort";
import { ProductCard } from "@/components/store/product-card";
import { buttonVariants } from "@/components/ui/button";
import {
  clearFiltersHref,
  hasFilterValues,
  parseCatalogFilters,
} from "@/lib/catalog";
import { SITE_URL } from "@/lib/constants";
import { getCatalog, getCategories } from "@/lib/data";
import { formatNumber } from "@/lib/format";

type ProductsSearchParams = {
  [key: string]: string | string[] | undefined;
};

interface ProductsPageProps {
  searchParams: Promise<ProductsSearchParams>;
}

export async function generateMetadata({
  searchParams,
}: ProductsPageProps): Promise<Metadata> {
  const params = await searchParams;
  const hasFilters =
    Boolean(params.q || params.category || params.minPrice || params.maxPrice) ||
    (typeof params.sort === "string" && params.sort !== "popular") ||
    (typeof params.page === "string" && params.page !== "1");
  const description =
    "Browse game keys, in-game currency, items, accounts, and boosting services in the 7PHANTOM vault. USD prices, transparent crypto fees, and instant or manual delivery.";

  return {
    title: "All products",
    description,
    alternates: { canonical: "/products" },
    openGraph: {
      type: "website",
      title: "All products",
      description,
      url: `${SITE_URL}/products`,
    },
    robots: hasFilters ? { index: false, follow: true } : undefined,
  };
}

export default function ProductsPage({ searchParams }: ProductsPageProps) {
  return (
    <Suspense fallback={<CatalogSkeleton />}>
      <CatalogContent searchParams={searchParams} />
    </Suspense>
  );
}

async function CatalogContent({ searchParams }: ProductsPageProps) {
  const params = await searchParams;
  const categories = await getCategories();
  const filters = parseCatalogFilters(
    params,
    categories.map((category) => category.slug),
  );
  const result = await getCatalog(filters);

  const selectedCategory = result.categories.find(
    (category) => category.slug === filters.category,
  );
  const start =
    result.total === 0 ? 0 : (result.page - 1) * result.pageSize + 1;
  const end = Math.min(result.page * result.pageSize, result.total);
  const noFilters = !hasFilterValues(filters);
  const resetHref = noFilters ? "/" : clearFiltersHref(filters);
  const bestSellerEligible =
    filters.sort === "popular" && noFilters && result.page === 1;

  return (
    <Container className="py-10 lg:py-14">
      <nav
        aria-label="Breadcrumb"
        className="flex flex-wrap items-center gap-2 font-sans text-[11px] uppercase tracking-[0.1em] text-muted-foreground"
      >
        <Link href="/" className="transition hover:text-foreground">
          Store
        </Link>
        <span aria-hidden>/</span>
        <span className="text-foreground/80">All products</span>
      </nav>

      <div className="mt-4 max-w-[720px]">
        <h1 className="font-heading text-4xl font-semibold leading-[0.98] tracking-[-0.03em] text-foreground sm:text-5xl">
          All drops.
        </h1>
        <p className="mt-4 max-w-[58ch] text-sm leading-relaxed text-muted-foreground sm:text-base">
          Every key, currency top-up, item, account, and boost in the vault.
          Filter by category or price — the 0% wallet path stays visible before
          you pay.
        </p>
      </div>

      <div className="mt-8 flex flex-col gap-2 sm:flex-row sm:items-center">
        <CatalogSearch filters={filters} />
        <CatalogSort filters={filters} />
      </div>

      <CatalogFilters filters={filters} categories={result.categories} />
      <CatalogActiveFilters
        filters={filters}
        categories={result.categories}
      />

      <div className="mt-6 flex flex-wrap items-center justify-between gap-2">
        <p
          aria-live="polite"
          className="font-mono text-xs tabular-nums text-muted-foreground"
        >
          <span className="text-foreground">{formatNumber(result.total)}</span>{" "}
          {result.total === 1 ? "drop" : "drops"}
        </p>
        {result.total > 0 ? (
          <p className="font-mono text-[11px] uppercase tracking-[0.08em] tabular-nums text-muted-foreground">
            Showing {formatNumber(start)}–{formatNumber(end)}
          </p>
        ) : null}
      </div>

      {result.products.length > 0 ? (
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {result.products.map((product, index) => (
            <ProductCard
              key={product.id}
              product={product}
              bestSeller={bestSellerEligible && index < 2}
            />
          ))}
        </div>
      ) : (
        <div className="mt-4 rounded-[14px] border border-border bg-card px-5 py-12 sm:px-8 sm:py-16">
          <div className="mx-auto max-w-md text-center">
            <h2 className="font-heading text-2xl font-semibold tracking-[-0.02em] text-foreground">
              {selectedCategory
                ? `No drops in ${selectedCategory.name} match.`
                : "No drops match."}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              {noFilters
                ? "The vault is between drops right now. Check back shortly or head to the storefront."
                : "Nothing in the vault matches those filters. Clear them or widen the range."}
            </p>
            <Link
              href={resetHref}
              className={buttonVariants({
                size: "lg",
                className: "mt-6 h-11 rounded-lg px-5 text-sm",
              })}
            >
              {noFilters ? "Back to store" : "Reset filters"}
            </Link>
          </div>
        </div>
      )}

      <CatalogPagination
        filters={filters}
        page={result.page}
        totalPages={result.totalPages}
      />
    </Container>
  );
}
