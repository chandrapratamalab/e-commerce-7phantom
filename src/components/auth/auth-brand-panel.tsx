import { cn } from "cn";
import { SevenMark } from "@/components/layout/seven-mark";

const rows = [
  { label: "Wallet checkout", value: "0% fee", accent: true },
  { label: "Delivery", value: "Instant when in stock" },
  { label: "Orders & codes", value: "One account" },
  { label: "Settlement", value: "Crypto-only", info: true },
];

export function AuthBrandPanel() {
  return (
    <aside className="relative hidden overflow-hidden rounded-[14px] border border-border bg-card p-8 lg:flex lg:flex-col">
      <SevenMark className="absolute -bottom-28 -right-20 h-[28rem] w-[19rem] text-foreground/[0.04]" />

      <div className="relative">
        <h2 className="max-w-[10ch] font-heading text-4xl font-semibold leading-[0.98] tracking-[-0.03em] text-foreground">
          Enter the vault.
        </h2>
        <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted-foreground">
          One account for your wallet, orders, and every delivered code. Top up
          once and keep moving.
        </p>
      </div>

      <div className="relative mt-auto pt-12">
        <div className="border-y border-border">
          {rows.map((row) => (
            <div
              key={row.label}
              className="flex items-center justify-between gap-4 border-b border-border py-3 last:border-b-0"
            >
              <span className="text-xs text-muted-foreground">{row.label}</span>
              <span
                className={cn(
                  "text-sm text-foreground/80",
                  row.accent && "font-mono text-[#c4b5fd]",
                  row.info && "text-info",
                )}
              >
                {row.value}
              </span>
            </div>
          ))}
        </div>

        <p className="mt-4 font-sans text-[11px] uppercase tracking-[0.12em] text-muted-foreground">
          USD pricing · Crypto-only settlement
        </p>
      </div>
    </aside>
  );
}
