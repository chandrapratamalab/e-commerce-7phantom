import { formatUsd } from "./format";
import type { CatalogQuery, CatalogSort } from "./data/types";

export const CATALOG_SORTS: { value: CatalogSort; label: string }[] = [
  { value: "popular", label: "Most selling" },
  { value: "price_asc", label: "Price: low to high" },
  { value: "price_desc", label: "Price: high to low" },
  { value: "newest", label: "Newest" },
];

export interface PriceRange {
  id: string;
  label: string;
  min: number;
  max?: number;
}

export const PRICE_RANGES: PriceRange[] = [
  { id: "under-10", label: "Under $10", min: 0, max: 9.99 },
  { id: "10-25", label: "$10 – $25", min: 10, max: 24.99 },
  { id: "25-50", label: "$25 – $50", min: 25, max: 49.99 },
  { id: "50-plus", label: "$50+", min: 50 },
];

function single(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

function numericParam(value: string | string[] | undefined): number | undefined {
  const text = single(value)?.trim();
  if (!text) return undefined;

  const parsed = Number(text);
  return Number.isFinite(parsed) ? parsed : undefined;
}

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

export function parseCatalogFilters(
  raw: Record<string, string | string[] | undefined>,
  categorySlugs: string[],
): CatalogQuery {
  const q = single(raw.q)?.trim().slice(0, 80) || undefined;

  const categoryParam = single(raw.category);
  const category =
    categoryParam && categorySlugs.includes(categoryParam)
      ? categoryParam
      : undefined;

  const sortParam = single(raw.sort);
  const sort = CATALOG_SORTS.some((option) => option.value === sortParam)
    ? (sortParam as CatalogSort)
    : "popular";

  let minPrice: number | undefined;
  let maxPrice: number | undefined;

  const minRaw = numericParam(raw.minPrice);
  if (minRaw != null && minRaw >= 0) {
    minPrice = round2(minRaw);
  }

  const maxRaw = numericParam(raw.maxPrice);
  if (maxRaw != null && maxRaw >= 0) {
    maxPrice = round2(maxRaw);
  }

  if (minPrice != null && maxPrice != null && minPrice > maxPrice) {
    [minPrice, maxPrice] = [maxPrice, minPrice];
  }

  const pageRaw = numericParam(raw.page);
  const page =
    pageRaw != null && Number.isInteger(pageRaw) && pageRaw > 0 ? pageRaw : 1;

  return { q, category, sort, minPrice, maxPrice, page };
}

export type CatalogPatch = Partial<CatalogQuery>;

export function catalogHref(
  filters: CatalogQuery,
  patch: CatalogPatch = {},
): string {
  const merged = { ...filters, ...patch };
  const params = new URLSearchParams();

  if (merged.q) params.set("q", merged.q);
  if (merged.category) params.set("category", merged.category);
  if (merged.sort !== "popular") params.set("sort", merged.sort);
  if (merged.minPrice != null) {
    params.set("minPrice", String(merged.minPrice));
  }
  if (merged.maxPrice != null) {
    params.set("maxPrice", String(merged.maxPrice));
  }
  if (merged.page > 1) params.set("page", String(merged.page));

  const query = params.toString();
  return query ? `/products?${query}` : "/products";
}

export function isPriceRangeActive(
  filters: CatalogQuery,
  range: PriceRange,
): boolean {
  return filters.minPrice === range.min && filters.maxPrice === range.max;
}

export function priceFilterLabel(filters: CatalogQuery): string | null {
  if (filters.minPrice == null && filters.maxPrice == null) return null;

  const preset = PRICE_RANGES.find(
    (range) =>
      range.min === filters.minPrice && range.max === filters.maxPrice,
  );
  if (preset) return preset.label;

  if (filters.minPrice != null && filters.maxPrice != null) {
    return `${formatUsd(filters.minPrice)} – ${formatUsd(filters.maxPrice)}`;
  }
  if (filters.minPrice != null) return `From ${formatUsd(filters.minPrice)}`;
  return `Under ${formatUsd(filters.maxPrice!)}`;
}

export function hasFilterValues(filters: CatalogQuery): boolean {
  return Boolean(
    filters.q ||
      filters.category ||
      filters.minPrice != null ||
      filters.maxPrice != null,
  );
}

export function clearFiltersHref(filters: CatalogQuery): string {
  return catalogHref(filters, {
    q: undefined,
    category: undefined,
    minPrice: undefined,
    maxPrice: undefined,
    page: 1,
  });
}
