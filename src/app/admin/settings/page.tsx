import { FeeSettingsForm } from "@/components/admin/fee-settings-form";
import { getFeeConfig } from "@/lib/data";

export default async function AdminSettingsPage() {
  const config = await getFeeConfig();

  return (
    <div className="space-y-6">
      <div>
        <p className="font-mono text-xs uppercase tracking-[0.16em] text-info">
          Dealing Desk Protocol
        </p>
        <h1 className="mt-1 font-heading text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Fee & Gateway Configuration
        </h1>
        <p className="mt-1 text-xs text-muted-foreground">
          Calibrate fee margins, rate lock expiration timers, top-up boundaries, and risk compliance policies.
        </p>
      </div>

      <FeeSettingsForm initialConfig={config} />
    </div>
  );
}
