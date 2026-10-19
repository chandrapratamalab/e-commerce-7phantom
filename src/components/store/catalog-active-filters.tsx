import Link from "next/link";
import { X } from "lucide-react";
import type { CatalogQuery, Category } from "@/lib/data/types";
import {
  catalogHref,
  clearFiltersHref,
  hasFilterValues,
  priceFilterLabel,
} from "@/lib/catalog";

interface CatalogActiveFiltersProps {
  filters: CatalogQuery;
  categories: Category[];
}

export function CatalogActiveFilters({
  filters,
  categories,
}: CatalogActiveFiltersProps) {
  if (!hasFilterValues(filters)) return null;

  const category = categories.find((item) => item.slug === filters.category);
  const price = priceFilterLabel(filters);
  const chips: { key: string; label: string; href: string }[] = [];

  if (filters.q) {
    chips.push({
      key: "q",
      label: `“${filters.q}”`,
      href: catalogHref(filters, { q: undefined, page: 1 }),
    });
  }

  if (category) {
    chips.push({
      key: "category",
      label: category.name,
      href: catalogHref(filters, { category: undefined, page: 1 }),
    });
  }

  if (price) {
    chips.push({
      key: "price",
      label: price,
      href: catalogHref(filters, {
        minPrice: undefined,
        maxPrice: undefined,
        page: 1,
      }),
    });
  }

  return (
    <div className="mt-4 flex flex-wrap items-center gap-2">
      <span className="font-sans text-[11px] uppercase tracking-[0.1em] text-muted-foreground">
        Active
      </span>
      {chips.map((chip) => (
        <Link
          key={chip.key}
          href={chip.href}
          aria-label={`Remove ${chip.label} filter`}
          className="inline-flex h-7 items-center gap-1 rounded-md border border-border bg-card px-2 font-sans text-[11px] text-muted-foreground transition hover:border-primary/40 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <span className="max-w-[26ch] truncate">{chip.label}</span>
          <X aria-hidden className="size-3" />
        </Link>
      ))}
      <Link
        href={clearFiltersHref(filters)}
        className="font-sans text-[11px] text-muted-foreground underline-offset-4 transition hover:text-foreground hover:underline"
      >
        Clear all
      </Link>
    </div>
  );
}
