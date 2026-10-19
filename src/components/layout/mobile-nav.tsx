"use client";

import Link from "next/link";
import {
  ArrowUpRight,
  LayoutDashboard,
  LogIn,
  Menu,
  Package,
  Settings,
  UserRound,
  Wallet,
} from "lucide-react";
import { BrandMark } from "@/components/layout/brand-mark";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { NAV_LINKS } from "@/lib/constants";
import { clearDemoRole, setDemoRole, useDemoRole } from "@/lib/demo-session";
import { formatUsd } from "@/lib/format";

export function MobileNav({ balanceUsd }: { balanceUsd: number }) {
  const role = useDemoRole();
  const isAdmin = role === "admin";

  return (
    <Sheet>
      <SheetTrigger
        render={
          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden"
            aria-label="Open menu"
          />
        }
      >
        <Menu className="size-5" />
      </SheetTrigger>

      <SheetContent
        side="right"
        className="w-[320px] max-w-[85vw] bg-background p-0"
      >
        <SheetHeader className="border-b border-border px-5 py-4 text-left">
          <BrandMark />
          <SheetTitle className="sr-only">Navigation menu</SheetTitle>
        </SheetHeader>

        <nav className="flex flex-col px-3 py-3">
          {isAdmin ? (
            <div className="mb-3 rounded-xl border border-primary/40 bg-primary/10 p-2.5">
              <SheetClose
                nativeButton={false}
                render={<Link href="/admin" />}
                className="flex items-center justify-between text-xs font-semibold text-primary"
              >
                <span className="flex items-center gap-2">
                  <LayoutDashboard className="size-4" />
                  Admin Dashboard (Ops Desk)
                </span>
                <ArrowUpRight className="size-3.5" />
              </SheetClose>
            </div>
          ) : null}

          {NAV_LINKS.map((link) => (
            <SheetClose
              key={link.href}
              nativeButton={false}
              render={<Link href={link.href} />}
              className="group flex items-center justify-between rounded-md px-3 py-2.5 text-sm text-muted-foreground transition hover:bg-muted hover:text-foreground"
            >
              {link.label}
              <ArrowUpRight className="size-3.5 opacity-40 transition group-hover:opacity-100" />
            </SheetClose>
          ))}

          <div className="my-2 border-t border-border/50" />

          <SheetClose
            nativeButton={false}
            render={<Link href="/orders" />}
            className="group flex items-center justify-between rounded-md px-3 py-2.5 text-sm text-muted-foreground transition hover:bg-muted hover:text-foreground"
          >
            <span className="flex items-center gap-2">
              <Package className="size-4 text-muted-foreground" />
              My Orders
            </span>
            <ArrowUpRight className="size-3.5 opacity-40 transition group-hover:opacity-100" />
          </SheetClose>

          <SheetClose
            nativeButton={false}
            render={<Link href="/wallet" />}
            className="group flex items-center justify-between rounded-md px-3 py-2.5 text-sm text-muted-foreground transition hover:bg-muted hover:text-foreground"
          >
            <span className="flex items-center gap-2">
              <Wallet className="size-4 text-info" />
              Wallet & Ledger
            </span>
            <ArrowUpRight className="size-3.5 opacity-40 transition group-hover:opacity-100" />
          </SheetClose>

          <SheetClose
            nativeButton={false}
            render={<Link href="/account" />}
            className="group flex items-center justify-between rounded-md px-3 py-2.5 text-sm text-muted-foreground transition hover:bg-muted hover:text-foreground"
          >
            <span className="flex items-center gap-2">
              <Settings className="size-4 text-muted-foreground" />
              Account Settings
            </span>
            <ArrowUpRight className="size-3.5 opacity-40 transition group-hover:opacity-100" />
          </SheetClose>

          {isAdmin ? (
            <SheetClose
              nativeButton={false}
              render={<Link href="/admin" />}
              className="group flex items-center justify-between rounded-md px-3 py-2.5 text-sm font-medium text-primary transition hover:bg-muted"
            >
              <span className="flex items-center gap-2">
                <LayoutDashboard className="size-4 text-primary" />
                Admin Dashboard
              </span>
              <ArrowUpRight className="size-3.5 opacity-40 transition group-hover:opacity-100" />
            </SheetClose>
          ) : null}
        </nav>

        <div className="mt-auto space-y-3 border-t border-border p-5">
          <Link
            href="/wallet"
            prefetch={false}
            className="flex items-center justify-between rounded-lg border border-border bg-card px-3 py-2.5"
          >
            <span className="flex items-center gap-2 text-xs text-muted-foreground">
              <Wallet className="size-4 text-info" />
              Demo balance
            </span>
            <span className="font-mono text-sm font-medium tabular-nums text-foreground">
              {formatUsd(balanceUsd)}
            </span>
          </Link>

          {role ? (
            <div className="space-y-2 rounded-lg border border-border bg-card p-3">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 font-sans text-[11px] uppercase tracking-[0.12em] text-muted-foreground">
                  <UserRound className="size-3.5 text-primary" />
                  {role}
                </span>
                <button
                  type="button"
                  onClick={() => setDemoRole(isAdmin ? "customer" : "admin")}
                  className="font-mono text-xs text-primary underline"
                >
                  Switch to {isAdmin ? "Customer" : "Admin"}
                </button>
              </div>
              <button
                type="button"
                onClick={clearDemoRole}
                className="w-full text-left text-xs text-danger/80 hover:text-danger"
              >
                Sign out
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              prefetch={false}
              className={buttonVariants({
                variant: "outline",
                size: "lg",
                className: "h-10 w-full gap-2 rounded-lg",
              })}
            >
              <LogIn className="size-4" />
              Sign in
            </Link>
          )}

          <Link
            href="/wallet/topup"
            prefetch={false}
            className={buttonVariants({
              size: "lg",
              className: "h-10 w-full gap-2 rounded-lg",
            })}
          >
            <Wallet className="size-4" />
            Top up wallet
          </Link>
        </div>
      </SheetContent>
    </Sheet>
  );
}
