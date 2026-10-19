import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { AdminOrderDetailView } from "@/components/admin/admin-order-detail-view";
import { Skeleton } from "@/components/ui/skeleton";
import { getOrder } from "@/lib/data";

interface AdminOrderDetailPageProps {
  params: Promise<{
    id: string;
  }>;
}

async function AdminOrderDetailContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const order = await getOrder(id);

  if (!order) {
    notFound();
  }

  return <AdminOrderDetailView order={order} />;
}

export default function AdminOrderDetailPage({
  params,
}: AdminOrderDetailPageProps) {
  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/admin/orders"
          className="inline-flex items-center gap-1.5 text-xs text-muted-foreground transition hover:text-foreground"
        >
          <ArrowLeft className="size-3.5" />
          Back to Orders
        </Link>
      </div>

      <Suspense
        fallback={
          <div className="space-y-6">
            <Skeleton className="h-28 w-full rounded-2xl bg-card" />
            <Skeleton className="h-48 w-full rounded-2xl bg-card" />
          </div>
        }
      >
        <AdminOrderDetailContent params={params} />
      </Suspense>
    </div>
  );
}
