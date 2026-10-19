import { Skeleton } from "@/components/ui/skeleton";

export default function AdminLoading() {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Skeleton className="h-4 w-32 bg-card" />
        <Skeleton className="h-8 w-64 bg-card" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Skeleton className="h-28 rounded-2xl bg-card" />
        <Skeleton className="h-28 rounded-2xl bg-card" />
        <Skeleton className="h-28 rounded-2xl bg-card" />
        <Skeleton className="h-28 rounded-2xl bg-card" />
      </div>
      <Skeleton className="h-96 rounded-2xl bg-card" />
    </div>
  );
}
