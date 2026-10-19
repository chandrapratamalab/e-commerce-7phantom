"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowLeft,
  Check,
  ChevronDown,
  Menu,
  RotateCcw,
  Shield,
} from "lucide-react";
import { adminResetDemoAction } from "@/actions/admin";
import { BrandMark } from "@/components/layout/brand-mark";
import { ADMIN_NAV_GROUPS } from "@/components/admin/admin-sidebar";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { setDemoRole, useDemoRole } from "@/lib/demo-session";
import type { AdminStats } from "@/lib/data/types";
import { cn } from "cn";

interface AdminTopbarProps {
  stats?: AdminStats;
}

export function AdminTopbar({ stats }: AdminTopbarProps) {
  const router = useRouter();
  const pathname = usePathname();
  const role = useDemoRole() ?? "admin";
  const [isResetting, setIsResetting] = useState(false);
  const [resetDone, setResetDone] = useState(false);

  async function handleResetDemo() {
    setIsResetting(true);
    try {
      await adminResetDemoAction();
      setResetDone(true);
      router.refresh();
      setTimeout(() => setResetDone(false), 2000);
    } finally {
      setIsResetting(false);
    }
  }

  return (
    <header className="sticky top-0 z-40 flex h-16 shrink-0 items-center justify-between border-b border-border bg-sidebar px-4 md:px-6">
      <div className="flex items-center gap-3">
        {/* Mobile menu sheet */}
        <Sheet>
          <SheetTrigger
            render={
              <Button
                variant="ghost"
                size="icon"
                className="lg:hidden"
                aria-label="Open admin navigation"
              />
            }
          >
            <Menu className="size-5" />
          </SheetTrigger>

          <SheetContent side="left" className="w-[280px] bg-sidebar p-0 flex flex-col">
            <SheetHeader className="border-b border-sidebar-border px-5 py-4 text-left">
              <div className="flex items-center justify-between">
                <BrandMark />
                <span className="rounded-md border border-primary/40 bg-primary/10 px-1.5 py-0.5 font-mono text-[11px] font-bold text-primary uppercase">
                  Ops Desk
                </span>
              </div>
              <SheetTitle className="sr-only">Admin Navigation</SheetTitle>
            </SheetHeader>

            <nav className="flex-1 space-y-5 overflow-y-auto px-3.5 py-4 scrollbar-thin">
              {ADMIN_NAV_GROUPS.map((group) => (
                <div key={group.heading} className="space-y-1">
                  <p className="px-2.5 pb-1 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground/70">
                    {group.heading}
                  </p>

                  <div className="space-y-0.5">
                    {group.items.map((item) => {
                      const Icon = item.icon;
                      const isActive =
                        item.href === "/admin"
                          ? pathname === "/admin"
                          : pathname.startsWith(item.href);
                      const badgeInfo = item.badge?.(stats);

                      return (
                        <SheetClose
                          key={item.href}
                          nativeButton={false}
                          render={<Link href={item.href} />}
                          className={cn(
                            "flex items-center justify-between rounded-xl px-2.5 py-2 text-xs font-medium transition",
                            isActive
                              ? "border border-primary/30 bg-primary/10 text-foreground font-semibold shadow-xs"
                              : "text-muted-foreground hover:bg-sidebar-accent/70 hover:text-foreground",
                          )}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <Icon
                              className={cn(
                                "size-4 shrink-0 transition",
                                isActive
                                  ? "text-primary"
                                  : "text-muted-foreground",
                              )}
                            />
                            <span className="truncate">{item.label}</span>
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0 ml-2">
                            {badgeInfo ? (
                              <span
                                className={cn(
                                  "rounded-md px-1.5 py-0.5 font-mono text-[11px] font-semibold uppercase tracking-wider",
                                  badgeInfo.variant === "danger" &&
                                    "border border-danger/40 bg-danger/15 text-danger",
                                  badgeInfo.variant === "warning" &&
                                    "border border-warning/40 bg-warning/15 text-warning",
                                  badgeInfo.variant === "info" &&
                                    "border border-info/40 bg-info/15 text-info",
                                  badgeInfo.variant === "default" &&
                                    "border border-border bg-secondary text-muted-foreground",
                                )}
                              >
                                {badgeInfo.label}
                              </span>
                            ) : null}

                            {isActive ? (
                              <span className="size-1.5 rounded-full bg-primary" />
                            ) : null}
                          </div>
                        </SheetClose>
                      );
                    })}
                  </div>
                </div>
              ))}
            </nav>

            <div className="mt-auto border-t border-sidebar-border p-4">
              <SheetClose
                nativeButton={false}
                render={<Link href="/" />}
                className="flex items-center justify-between rounded-xl border border-sidebar-border bg-secondary/30 px-3 py-2 text-xs text-muted-foreground transition hover:border-sidebar-border/80 hover:bg-secondary/60 hover:text-foreground"
              >
                <span className="flex items-center gap-2">
                  <ArrowLeft className="size-3.5" />
                  Back to Storefront
                </span>
                <span className="font-mono text-[11px] text-info">Buyer UI</span>
              </SheetClose>
            </div>
          </SheetContent>
        </Sheet>

        <div className="hidden sm:block">
          <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
            7PHANTOM Control Plane
          </span>
        </div>
      </div>

      {/* Right controls */}
      <div className="flex items-center gap-2.5">
        {/* Reset Demo State Button */}
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleResetDemo}
          disabled={isResetting}
          title="Reset in-memory database to initial fixtures"
          className="h-8 gap-1.5 rounded-lg border-border text-xs text-muted-foreground hover:text-foreground"
        >
          <RotateCcw
            className={cn("size-3", isResetting && "animate-spin text-primary")}
          />
          {resetDone ? (
            <span className="text-success flex items-center gap-1">
              <Check className="size-3" /> Reset!
            </span>
          ) : (
            <span className="hidden sm:inline">Reset Demo</span>
          )}
        </Button>

        {/* Persona Role Switcher */}
        <details className="relative">
          <summary className="flex h-8 cursor-pointer list-none items-center gap-1.5 rounded-lg border border-border bg-card px-2.5 font-sans text-xs text-foreground transition hover:border-primary/50 [&::-webkit-details-marker]:hidden">
            <Shield className="size-3.5 text-primary" />
            <span className="capitalize font-mono text-[11px]">{role}</span>
            <ChevronDown className="size-3 text-muted-foreground" />
          </summary>

          <div className="absolute right-0 top-full z-50 mt-1.5 w-48 rounded-xl border border-border bg-card p-1.5 shadow-xl">
            <p className="px-2.5 py-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              Switch Persona
            </p>
            <button
              type="button"
              onClick={() => setDemoRole("admin")}
              className="w-full rounded-lg px-2.5 py-1.5 text-left text-xs text-foreground transition hover:bg-secondary"
            >
              Admin (Full Control)
            </button>
            <button
              type="button"
              onClick={() => setDemoRole("customer")}
              className="w-full rounded-lg px-2.5 py-1.5 text-left text-xs text-foreground transition hover:bg-secondary"
            >
              Customer (Buyer view)
            </button>
          </div>
        </details>
      </div>
    </header>
  );
}
