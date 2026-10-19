export function AuthSkeleton() {
  return (
    <div
      aria-hidden
      className="w-full rounded-[14px] border border-border bg-card p-6 sm:p-8"
    >
      <div className="h-9 w-32 animate-pulse rounded bg-muted" />
      <div className="mt-4 h-4 w-full animate-pulse rounded bg-muted" />
      <div className="mt-2 h-4 w-2/3 animate-pulse rounded bg-muted" />
      <div className="mt-8 space-y-4">
        <div className="h-11 w-full animate-pulse rounded-lg bg-muted" />
        <div className="h-11 w-full animate-pulse rounded-lg bg-muted" />
        <div className="h-11 w-full animate-pulse rounded-lg bg-muted" />
      </div>
    </div>
  );
}
