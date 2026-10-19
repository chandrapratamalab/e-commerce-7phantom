import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Container } from "@/components/layout/container";
import { PayView } from "@/components/payment/pay-view";
import { Skeleton } from "@/components/ui/skeleton";
import { getOrder } from "@/lib/data";

interface PayPageProps {
  params: Promise<{
    orderId: string;
  }>;
}

export const metadata: Metadata = {
  title: "Crypto Payment Invoice — 7PHANTOM",
  robots: {
    index: false,
    follow: false,
  },
};

async function PayContent({
  params,
}: {
  params: Promise<{ orderId: string }>;
}) {
  const { orderId } = await params;
  const order = await getOrder(orderId);
  if (!order) {
    notFound();
  }

  return <PayView order={order} />;
}

function PaySkeleton() {
  return (
    <div className="grid gap-8 lg:grid-cols-[1.4fr_1fr]">
      <Skeleton className="h-[450px] w-full rounded-2xl bg-card" />
      <Skeleton className="h-72 w-full rounded-2xl bg-card" />
    </div>
  );
}

export default function PayPage({ params }: PayPageProps) {
  return (
    <main className="py-8 md:py-12">
      <Container>
        <Suspense fallback={<PaySkeleton />}>
          <PayContent params={params} />
        </Suspense>
      </Container>
    </main>
  );
}
