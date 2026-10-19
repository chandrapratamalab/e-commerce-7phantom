"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ShieldCheck, UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { setDemoRole } from "@/lib/demo-session";

export function DemoAccess({ next }: { next: string }) {
  const router = useRouter();
  const [entering, setEntering] = useState<"customer" | "admin" | null>(null);

  function enter(role: "customer" | "admin") {
    if (entering) return;
    setEntering(role);

    setDemoRole(role);
    router.push(next);
  }

  return (
    <div className="mt-6 border-t border-border pt-5">
      <div className="flex items-center justify-between gap-4">
        <p className="font-sans text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
          Demo access
        </p>
        <span className="font-sans text-[11px] text-muted-foreground">
          Mock only
        </span>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2">
        <Button
          type="button"
          variant="outline"
          className="h-9 gap-2 rounded-lg px-3 text-xs"
          onClick={() => enter("customer")}
          disabled={entering !== null}
        >
          <UserRound className="size-3.5" />
          {entering === "customer" ? "Entering..." : "Customer"}
        </Button>
        <Button
          type="button"
          variant="outline"
          className="h-9 gap-2 rounded-lg px-3 text-xs"
          onClick={() => enter("admin")}
          disabled={entering !== null}
        >
          <ShieldCheck className="size-3.5" />
          {entering === "admin" ? "Entering..." : "Admin"}
        </Button>
      </div>

      <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
        No real account, email, or session is created. Use this to preview the
        customer or admin flow.
      </p>
    </div>
  );
}
