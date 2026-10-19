import { Container } from "@/components/layout/container";

export default function ProductLoading() {
  return (
    <div className="pb-24 lg:pb-0">
      <Container className="py-8 lg:py-12" aria-hidden>
        <div className="h-3 w-72 animate-pulse rounded bg-muted" />

        <div className="mt-6 grid gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12">
          <div>
            <div className="aspect-[4/3] animate-pulse rounded-[14px] border border-border bg-card" />
            <div className="mt-3 grid grid-cols-3 gap-px bg-border">
              <div className="h-16 bg-background" />
              <div className="h-16 bg-background" />
              <div className="h-16 bg-background" />
            </div>
          </div>

          <div>
            <div className="h-10 w-4/5 animate-pulse rounded bg-muted" />
            <div className="mt-3 h-4 w-40 animate-pulse rounded bg-muted" />
            <div className="mt-6 h-8 w-32 animate-pulse rounded bg-muted" />
            <div className="mt-6 space-y-2">
              <div className="h-4 w-full animate-pulse rounded bg-muted" />
              <div className="h-4 w-11/12 animate-pulse rounded bg-muted" />
              <div className="h-4 w-3/4 animate-pulse rounded bg-muted" />
            </div>
            <div className="mt-8 h-[540px] animate-pulse rounded-[14px] border border-border bg-card" />
          </div>
        </div>
      </Container>
    </div>
  );
}
