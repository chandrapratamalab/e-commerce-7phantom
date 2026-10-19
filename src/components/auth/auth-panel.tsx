import type { ReactNode } from "react";

export function AuthPanel({ children }: { children: ReactNode }) {
  return (
    <section className="w-full rounded-[14px] border border-border bg-card p-6 sm:p-8">
      {children}
    </section>
  );
}
