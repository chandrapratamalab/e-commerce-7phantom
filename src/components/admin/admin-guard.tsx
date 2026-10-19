"use client";

import Link from "next/link";
import { ArrowLeft, Lock, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { setDemoRole, useDemoRole } from "@/lib/demo-session";

export function AdminGuard({ children }: { children: React.ReactNode }) {
  const role = useDemoRole();

  if (role === "customer") {
    return (
      <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center p-6">
        <div className="max-w-md rounded-2xl border border-danger/40 bg-card p-6 text-center shadow-xl sm:p-8">
          <div className="mx-auto flex size-12 items-center justify-center rounded-2xl border border-danger/40 bg-danger/10 text-danger">
            <Lock className="size-6" />
          </div>

          <h2 className="mt-4 font-heading text-xl font-bold tracking-tight text-foreground">
            403 — Operator Access Restricted
          </h2>

          <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
            You are currently browsing with the{" "}
            <strong className="text-foreground">Customer</strong> demo role.
            The control plane requires operator permissions.
          </p>

          <div className="mt-6 flex flex-col gap-2.5">
            <Button
              type="button"
              onClick={() => setDemoRole("admin")}
              className="h-10 w-full gap-2 rounded-xl text-xs font-semibold shadow-md shadow-primary/20"
            >
              <Sparkles className="size-3.5" />
              Switch to Admin Persona (1-Click)
            </Button>

            <Link
              href="/"
              className="inline-flex h-9 items-center justify-center gap-1.5 rounded-xl border border-border bg-secondary text-xs text-muted-foreground hover:text-foreground"
            >
              <ArrowLeft className="size-3.5" />
              Return to Storefront
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
