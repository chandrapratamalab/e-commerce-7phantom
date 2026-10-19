"use client";

import { type FormEvent, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Search, X } from "lucide-react";
import type { CatalogQuery } from "@/lib/data/types";
import { catalogHref } from "@/lib/catalog";

interface CatalogSearchProps {
  filters: CatalogQuery;
}

export function CatalogSearch({ filters }: CatalogSearchProps) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const lastCommittedRef = useRef(filters.q ?? "");
  const [value, setValue] = useState(filters.q ?? "");

  // When the query changes from outside the field (header search, active-filter
  // chip), mirror it. A value this field just committed is already represented
  // by the input, so it never overwrites in-flight typing.
  useEffect(() => {
    const nextQuery = filters.q ?? "";
    if (nextQuery === lastCommittedRef.current) return;

    lastCommittedRef.current = nextQuery;
    setValue(nextQuery);
  }, [filters.q]);

  useEffect(() => {
    const trimmed = value.trim();
    if (trimmed === (filters.q ?? "")) return;

    const timer = window.setTimeout(() => {
      if (document.activeElement !== inputRef.current) {
        const currentQuery =
          new URLSearchParams(window.location.search).get("q") ?? "";
        lastCommittedRef.current = currentQuery;
        setValue(currentQuery);
        return;
      }

      lastCommittedRef.current = trimmed;
      router.replace(
        catalogHref(filters, { q: trimmed || undefined, page: 1 }),
        { scroll: false },
      );
    }, 300);

    return () => window.clearTimeout(timer);
  }, [filters, router, value]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmed = value.trim();
    if (trimmed === (filters.q ?? "")) return;

    lastCommittedRef.current = trimmed;
    router.push(catalogHref(filters, { q: trimmed || undefined, page: 1 }));
  }

  return (
    <form
      role="search"
      onSubmit={handleSubmit}
      className="relative min-w-0 flex-1"
    >
      <label htmlFor="catalog-search" className="sr-only">
        Search products
      </label>
      <Search
        aria-hidden
        className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
      />
      <input
        ref={inputRef}
        id="catalog-search"
        name="q"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        maxLength={80}
        autoComplete="off"
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck={false}
        placeholder="Search drops, games, services..."
        className="h-11 w-full rounded-lg border border-border bg-card pl-9 pr-10 text-sm text-foreground outline-none transition placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-ring/40"
      />
      {value ? (
        <button
          type="button"
          onClick={() => {
            setValue("");
            inputRef.current?.focus();
          }}
          aria-label="Clear search"
          className="absolute right-1.5 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-md text-muted-foreground transition hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <X aria-hidden className="size-3.5" />
        </button>
      ) : null}
    </form>
  );
}
