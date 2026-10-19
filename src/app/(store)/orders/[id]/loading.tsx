import { Container } from "@/components/layout/container";
import { Skeleton } from "@/components/ui/skeleton";

export default function OrderDetailLoading() {
  return (
    <main className="py-8 md:py-12">
      <Container>
        <div className="mb-6">
          <Skeleton className="h-4 w-28 bg-card" />
        </div>
        <div className="space-y-6">
          <Skeleton className="h-28 w-full rounded-2xl bg-card" />
          <Skeleton className="h-24 w-full rounded-2xl bg-card" />
          <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
            <Skeleton className="h-96 w-full rounded-2xl bg-card" />
            <Skeleton className="h-72 w-full rounded-2xl bg-card" />
          </div>
        </div>
      </Container>
    </main>
  );
}
