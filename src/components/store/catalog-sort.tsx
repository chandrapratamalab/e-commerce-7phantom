"use client";

import type { ChangeEvent } from "react";
import { useRouter } from "next/navigation";
import { ChevronDown } from "lucide-react";
import type {
  CatalogQuery,
  CatalogSort as CatalogSortValue,
} from "@/lib/data/types";
import { CATALOG_SORTS, catalogHref } from "@/lib/catalog";

interface CatalogSortProps {
  filters: CatalogQuery;
}

export function CatalogSort({ filters }: CatalogSortProps) {
  const router = useRouter();

  function handleChange(event: ChangeEvent<HTMLSelectElement>) {
    const sort = event.target.value as CatalogSortValue;
    if (sort === filters.sort) return;

    router.push(catalogHref(filters, { sort, page: 1 }), { scroll: false });
  }

  return (
    <div className="relative w-full sm:w-[190px]">
      <label htmlFor="catalog-sort" className="sr-only">
        Sort products
      </label>
      <select
        id="catalog-sort"
        value={filters.sort}
        onChange={handleChange}
        className="h-11 w-full appearance-none rounded-lg border border-border bg-card pl-3 pr-9 text-sm text-foreground outline-none transition hover:border-primary/40 focus:border-primary focus:ring-2 focus:ring-ring/40"
      >
        {CATALOG_SORTS.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <ChevronDown
        aria-hidden
        className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
      />
    </div>
  );
}
