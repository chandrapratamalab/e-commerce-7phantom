import { Container } from "@/components/layout/container";
import { Skeleton } from "@/components/ui/skeleton";

export default function OrdersLoading() {
  return (
    <main className="py-8 md:py-12">
      <Container>
        <div className="mb-6 space-y-2">
          <Skeleton className="h-4 w-28 bg-card" />
          <Skeleton className="h-9 w-64 bg-card" />
        </div>
        <div className="space-y-4">
          <div className="flex gap-2">
            <Skeleton className="h-9 w-24 rounded-xl bg-card" />
            <Skeleton className="h-9 w-24 rounded-xl bg-card" />
            <Skeleton className="h-9 w-24 rounded-xl bg-card" />
          </div>
          <Skeleton className="h-96 w-full rounded-2xl bg-card" />
        </div>
      </Container>
    </main>
  );
}
