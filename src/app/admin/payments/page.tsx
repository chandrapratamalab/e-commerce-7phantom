import { PaymentTable } from "@/components/admin/payment-table";
import { adminGetPayments } from "@/lib/data";

export default async function AdminPaymentsPage() {
  const payments = await adminGetPayments();

  return (
    <div className="space-y-6">
      <div>
        <p className="font-mono text-xs uppercase tracking-[0.16em] text-info">
          Settlement Rail Monitoring
        </p>
        <h1 className="mt-1 font-heading text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Crypto Payments & Events
        </h1>
        <p className="mt-1 text-xs text-muted-foreground">
          Real-time transaction tracking, on-chain confirmations, AML risk scores, and raw webhook payloads.
        </p>
      </div>

      <PaymentTable payments={payments} />
    </div>
  );
}
