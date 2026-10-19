import { AuditLogTable } from "@/components/admin/audit-log-table";
import { adminGetAuditLogs } from "@/lib/data";

export default async function AdminAuditLogsPage() {
  const logs = await adminGetAuditLogs();

  return (
    <div className="space-y-6">
      <div>
        <p className="font-mono text-xs uppercase tracking-[0.16em] text-info">
          Immutable System Audit
        </p>
        <h1 className="mt-1 font-heading text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Audit Logs
        </h1>
        <p className="mt-1 text-xs text-muted-foreground">
          Track all administrative state changes, product modifications, stock batch imports, and AML actions.
        </p>
      </div>

      <AuditLogTable logs={logs} />
    </div>
  );
}
