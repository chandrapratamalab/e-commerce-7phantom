import { AdminOrderTable } from "@/components/admin/admin-order-table";
import { adminListOrders } from "@/lib/data";

export default async function AdminOrdersPage() {
  const orders = await adminListOrders();

  return (
    <div className="space-y-6">
      <div>
        <p className="font-mono text-xs uppercase tracking-[0.16em] text-info">
          Dealing Desk Operations
        </p>
        <h1 className="mt-1 font-heading text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Orders & Compliance
        </h1>
        <p className="mt-1 text-xs text-muted-foreground">
          Monitor incoming crypto invoices, review AML security holds, and dispatch manual services.
        </p>
      </div>

      <AdminOrderTable orders={orders} />
    </div>
  );
}
