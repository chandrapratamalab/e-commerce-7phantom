"use client";

import Link from "next/link";
import { ArrowUpRight, LogIn, Menu, Wallet } from "lucide-react";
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
import { formatUsd } from "@/lib/format";

export function MobileNav({ balanceUsd }: { balanceUsd: number }) {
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
          {NAV_LINKS.map((link) => (
            <SheetClose
              key={link.href}
              nativeButton={false}
              render={<Link href={link.href} />}
              className="group flex items-center justify-between rounded-md px-3 py-3 text-sm text-muted-foreground transition hover:bg-muted hover:text-foreground"
            >
              {link.label}
              <ArrowUpRight className="size-3.5 opacity-40 transition group-hover:opacity-100" />
            </SheetClose>
          ))}
        </nav>

        <div className="mt-auto space-y-3 border-t border-border p-5">
          <Link
            href="/wallet"
            prefetch={false}
            className="flex items-center justify-between rounded-lg border border-border bg-card px-3 py-2.5"
          >
            <span className="flex items-center gap-2 text-xs text-muted-foreground">
              <Wallet className="size-4 text-info" />
              Demo wallet balance
            </span>
            <span className="font-mono text-sm font-medium tabular-nums">
              {formatUsd(balanceUsd)}
            </span>
          </Link>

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
