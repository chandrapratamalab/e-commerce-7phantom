import { Container } from "@/components/layout/container";

export function CatalogSkeleton() {
  return (
    <Container className="py-10 lg:py-14" aria-hidden>
      <div className="h-3 w-44 animate-pulse rounded bg-muted" />

      <div className="mt-6 h-10 w-56 animate-pulse rounded bg-muted sm:h-12" />
      <div className="mt-4 h-4 w-full max-w-xl animate-pulse rounded bg-muted" />
      <div className="mt-2 h-4 w-3/4 max-w-lg animate-pulse rounded bg-muted" />

      <div className="mt-8 flex flex-col gap-2 sm:flex-row">
        <div className="h-11 flex-1 animate-pulse rounded-lg bg-muted" />
        <div className="h-11 animate-pulse rounded-lg bg-muted sm:w-[190px]" />
      </div>

      <div className="mt-4 space-y-3 border-y border-border py-4">
        <div className="h-8 w-full animate-pulse rounded bg-muted" />
        <div className="h-8 w-2/3 animate-pulse rounded bg-muted" />
      </div>

      <div className="mt-6 h-3 w-32 animate-pulse rounded bg-muted" />

      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {Array.from({ length: 8 }).map((_, index) => (
          <div
            key={index}
            className="overflow-hidden rounded-[14px] border border-border bg-card"
          >
            <div className="aspect-[4/3] animate-pulse bg-muted" />
            <div className="space-y-2 p-4">
              <div className="h-4 w-11/12 animate-pulse rounded bg-muted" />
              <div className="h-3 w-1/2 animate-pulse rounded bg-muted" />
              <div className="mt-5 h-5 w-20 animate-pulse rounded bg-muted" />
            </div>
          </div>
        ))}
      </div>
    </Container>
  );
}
