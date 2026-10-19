import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import type { CatalogQuery } from "@/lib/data/types";
import { catalogHref } from "@/lib/catalog";
import { cn } from "cn";

interface CatalogPaginationProps {
  filters: CatalogQuery;
  page: number;
  totalPages: number;
}

const controlClass =
  "inline-flex h-9 items-center gap-1.5 rounded-lg border border-border bg-card px-3 font-sans text-xs text-muted-foreground transition hover:border-primary/40 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

export function CatalogPagination({
  filters,
  page,
  totalPages,
}: CatalogPaginationProps) {
  if (totalPages <= 1) return null;

  const previousHref =
    page > 1 ? catalogHref(filters, { page: page - 1 }) : null;
  const nextHref =
    page < totalPages ? catalogHref(filters, { page: page + 1 }) : null;
  const pages = Array.from({ length: totalPages }, (_, index) => index + 1);

  return (
    <nav
      aria-label="Pagination"
      className="mt-10 flex flex-col gap-4 border-t border-border pt-6 sm:flex-row sm:items-center sm:justify-between"
    >
      <p className="font-mono text-[11px] uppercase tracking-[0.08em] tabular-nums text-muted-foreground">
        Page {page} of {totalPages}
      </p>

      <div className="flex items-center gap-1.5">
        {previousHref ? (
          <Link href={previousHref} className={controlClass}>
            <ArrowLeft aria-hidden className="size-3.5" />
            Previous
          </Link>
        ) : (
          <span className={cn(controlClass, "pointer-events-none opacity-40")}>
            <ArrowLeft aria-hidden className="size-3.5" />
            Previous
          </span>
        )}

        <div className="flex items-center gap-1">
          {pages.map((pageNumber) =>
            pageNumber === page ? (
              <span
                key={pageNumber}
                aria-current="page"
                className="grid size-9 place-items-center rounded-lg bg-primary font-mono text-xs tabular-nums text-primary-foreground"
              >
                {pageNumber}
              </span>
            ) : (
              <Link
                key={pageNumber}
                href={catalogHref(filters, { page: pageNumber })}
                aria-label={`Page ${pageNumber}`}
                className="grid size-9 place-items-center rounded-lg border border-border font-mono text-xs tabular-nums text-muted-foreground transition hover:border-primary/40 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {pageNumber}
              </Link>
            ),
          )}
        </div>

        {nextHref ? (
          <Link href={nextHref} className={controlClass}>
            Next
            <ArrowRight aria-hidden className="size-3.5" />
          </Link>
        ) : (
          <span className={cn(controlClass, "pointer-events-none opacity-40")}>
            Next
            <ArrowRight aria-hidden className="size-3.5" />
          </span>
        )}
      </div>
    </nav>
  );
}
