import type { ReactNode } from "react";
import Link from "next/link";
import { cn } from "cn";
import type { CatalogQuery, Category } from "@/lib/data/types";
import {
  catalogHref,
  isPriceRangeActive,
  PRICE_RANGES,
} from "@/lib/catalog";
import { formatNumber } from "@/lib/format";

interface CatalogFiltersProps {
  filters: CatalogQuery;
  categories: Category[];
}

export function CatalogFilters({ filters, categories }: CatalogFiltersProps) {
  const totalActive = categories.reduce(
    (sum, category) => sum + category.productCount,
    0,
  );

  return (
    <div className="mt-4 border-y border-border py-4">
      <div className="flex flex-col gap-3">
        <FilterRow label="Category">
          <FilterPill
            href={catalogHref(filters, { category: undefined, page: 1 })}
            active={!filters.category}
            label="All drops"
            count={totalActive}
          />
          {categories.map((category) => (
            <FilterPill
              key={category.id}
              href={catalogHref(filters, {
                category: category.slug,
                page: 1,
              })}
              active={filters.category === category.slug}
              label={category.name}
              count={category.productCount}
            />
          ))}
        </FilterRow>

        <FilterRow label="Price">
          <FilterPill
            href={catalogHref(filters, {
              minPrice: undefined,
              maxPrice: undefined,
              page: 1,
            })}
            active={filters.minPrice == null && filters.maxPrice == null}
            label="Any price"
          />
          {PRICE_RANGES.map((range) => (
            <FilterPill
              key={range.id}
              href={catalogHref(filters, {
                minPrice: range.min,
                maxPrice: range.max,
                page: 1,
              })}
              active={isPriceRangeActive(filters, range)}
              label={range.label}
            />
          ))}
        </FilterRow>
      </div>
    </div>
  );
}

function FilterRow({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <div
      role="group"
      aria-labelledby={`catalog-filter-${label.toLowerCase()}`}
      className="flex flex-col gap-2 sm:flex-row sm:items-start"
    >
      <span
        id={`catalog-filter-${label.toLowerCase()}`}
        className="shrink-0 font-sans text-[11px] uppercase tracking-[0.12em] text-muted-foreground sm:w-16 sm:pt-2"
      >
        {label}
      </span>
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:flex-wrap sm:overflow-visible sm:pb-0">
        {children}
      </div>
    </div>
  );
}

function FilterPill({
  href,
  active,
  label,
  count,
}: {
  href: string;
  active: boolean;
  label: string;
  count?: number;
}) {
  return (
    <Link
      href={href}
      aria-current={active ? "true" : undefined}
      className={cn(
        "inline-flex h-8 shrink-0 items-center gap-1.5 rounded-md border px-2.5 font-sans text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        active
          ? "border-primary/60 bg-primary/10 text-foreground"
          : "border-border bg-transparent text-muted-foreground hover:border-primary/40 hover:text-foreground",
      )}
    >
      {label}
      {count !== undefined ? (
        <span
          className={cn(
            "font-mono text-[11px] tabular-nums",
            active ? "text-foreground/70" : "text-muted-foreground",
          )}
        >
          {formatNumber(count)}
        </span>
      ) : null}
    </Link>
  );
}
