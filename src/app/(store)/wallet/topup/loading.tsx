import { Container } from "@/components/layout/container";
import { Skeleton } from "@/components/ui/skeleton";

export default function TopupLoading() {
  return (
    <main className="py-8 md:py-12">
      <Container>
        <div className="mb-6 space-y-2">
          <Skeleton className="h-4 w-24 bg-card" />
          <Skeleton className="h-9 w-64 bg-card" />
        </div>
        <div className="grid gap-8 lg:grid-cols-[1.3fr_1fr]">
          <Skeleton className="h-96 w-full rounded-2xl bg-card" />
          <Skeleton className="h-72 w-full rounded-2xl bg-card" />
        </div>
      </Container>
    </main>
  );
}
