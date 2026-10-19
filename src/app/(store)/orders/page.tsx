import { Suspense } from "react";
import type { Metadata } from "next";
import { Container } from "@/components/layout/container";
import { OrderStatusTabs } from "@/components/orders/order-status-tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { getOrders } from "@/lib/data";

export const metadata: Metadata = {
  title: "My Orders — 7PHANTOM",
  description: "View past orders, track delivery status, and retrieve your digital activation keys.",
  robots: {
    index: false,
    follow: false,
  },
};

async function OrdersContent() {
  const orders = await getOrders("usr_customer");
  return <OrderStatusTabs orders={orders} />;
}

function OrdersSkeleton() {
  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <Skeleton className="h-9 w-24 rounded-xl bg-card" />
        <Skeleton className="h-9 w-24 rounded-xl bg-card" />
        <Skeleton className="h-9 w-24 rounded-xl bg-card" />
      </div>
      <Skeleton className="h-96 w-full rounded-2xl bg-card" />
    </div>
  );
}

export default function OrdersPage() {
  return (
    <main className="py-8 md:py-12">
      <Container>
        <div className="mb-6">
          <p className="font-mono text-xs uppercase tracking-[0.16em] text-info">
            Purchase History
          </p>
          <h1 className="mt-1 font-heading text-3xl font-bold tracking-tight text-foreground md:text-4xl">
            My Orders & Keys
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Track your crypto payments, instant auto-stock deliveries, and revealed license codes.
          </p>
        </div>

        <Suspense fallback={<OrdersSkeleton />}>
          <OrdersContent />
        </Suspense>
      </Container>
    </main>
  );
}
