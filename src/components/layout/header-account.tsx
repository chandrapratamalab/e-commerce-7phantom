"use client";

import Link from "next/link";
import {
  ChevronDown,
  LayoutDashboard,
  Package,
  Settings,
  UserRound,
  Wallet,
} from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { clearDemoRole, setDemoRole, useDemoRole } from "@/lib/demo-session";

export function HeaderAccount() {
  const role = useDemoRole();

  if (!role) {
    return (
      <div className="hidden items-center sm:flex">
        <Link
          href="/login"
          prefetch={false}
          className={buttonVariants({
            variant: "ghost",
            size: "sm",
            className: "h-9 rounded-lg px-2.5 text-[13px]",
          })}
        >
          Sign in
        </Link>
      </div>
    );
  }

  const isAdmin = role === "admin";

  return (
    <div className="hidden sm:flex items-center gap-2">
      {isAdmin ? (
        <Link
          href="/admin"
          className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-primary/50 bg-primary/10 px-2.5 text-xs font-semibold text-primary hover:bg-primary/20 transition shadow-xs"
          title="Open Admin Operations Dashboard"
        >
          <LayoutDashboard className="size-3.5" />
          <span>Admin Dashboard</span>
        </Link>
      ) : null}

      <details className="relative">
        <summary className="flex h-9 cursor-pointer list-none items-center gap-1.5 rounded-lg border border-border bg-card px-2.5 font-sans text-[11px] uppercase tracking-[0.12em] text-muted-foreground transition hover:border-primary/50 hover:text-foreground [&::-webkit-details-marker]:hidden">
          <UserRound aria-hidden className="size-3.5 text-primary" />
          <span className="capitalize">{role}</span>
          <ChevronDown aria-hidden className="size-3 text-muted-foreground" />
        </summary>

      <div className="absolute right-0 top-full z-50 mt-2 w-56 rounded-xl border border-border bg-card p-1.5 shadow-xl">
        <div className="border-b border-border/60 px-3 py-2">
          <p className="font-heading text-xs font-semibold text-foreground">
            {isAdmin ? "7PHANTOM Admin" : "Alex Rivera"}
          </p>
          <p className="font-mono text-[11px] text-muted-foreground">
            {isAdmin ? "admin@7phantom.gg" : "alex@example.com"}
          </p>
        </div>

        <div className="py-1">
          {isAdmin ? (
            <Link
              href="/admin"
              className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-primary transition hover:bg-muted"
            >
              <LayoutDashboard className="size-3.5" />
              Admin Dashboard
            </Link>
          ) : null}

          <Link
            href="/orders"
            className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs text-foreground/80 transition hover:bg-muted hover:text-foreground"
          >
            <Package className="size-3.5 text-muted-foreground" />
            My Orders
          </Link>

          <Link
            href="/wallet"
            className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs text-foreground/80 transition hover:bg-muted hover:text-foreground"
          >
            <Wallet className="size-3.5 text-info" />
            Wallet & Top-up
          </Link>

          <Link
            href="/account"
            className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs text-foreground/80 transition hover:bg-muted hover:text-foreground"
          >
            <Settings className="size-3.5 text-muted-foreground" />
            Account Settings
          </Link>
        </div>

        <div className="border-t border-border/60 px-3 py-2">
          <div className="flex items-center justify-between text-[11px] text-muted-foreground">
            <span>Demo role</span>
            <button
              type="button"
              onClick={() => setDemoRole(isAdmin ? "customer" : "admin")}
              className="font-mono text-primary underline underline-offset-2 hover:text-foreground"
            >
              Switch to {isAdmin ? "Customer" : "Admin"}
            </button>
          </div>
        </div>

        <div className="border-t border-border/60 pt-1">
          <button
            type="button"
            onClick={clearDemoRole}
            className="w-full rounded-lg px-3 py-1.5 text-left text-xs text-danger/90 transition hover:bg-muted hover:text-danger"
          >
            Sign out
          </button>
        </div>
      </div>
    </details>
    </div>
  );
}
