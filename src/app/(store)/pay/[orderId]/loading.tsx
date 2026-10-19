import { Container } from "@/components/layout/container";
import { Skeleton } from "@/components/ui/skeleton";

export default function PayLoading() {
  return (
    <main className="py-8 md:py-12">
      <Container>
        <div className="grid gap-8 lg:grid-cols-[1.4fr_1fr]">
          <Skeleton className="h-[450px] w-full rounded-2xl bg-card" />
          <Skeleton className="h-72 w-full rounded-2xl bg-card" />
        </div>
      </Container>
    </main>
  );
}
