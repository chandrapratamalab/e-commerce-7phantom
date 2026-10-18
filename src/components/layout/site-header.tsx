import Link from "next/link";
import { ArrowUpRight, Search, Wallet } from "lucide-react";
import { BrandMark } from "@/components/layout/brand-mark";
import { Container } from "@/components/layout/container";
import { MobileNav } from "@/components/layout/mobile-nav";
import { buttonVariants } from "@/components/ui/button";
import { NAV_LINKS } from "@/lib/constants";
import { formatUsd } from "@/lib/format";

interface SiteHeaderProps {
  balanceUsd: number;
}

export function SiteHeader({ balanceUsd }: SiteHeaderProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background">
      <Container className="flex h-16 items-center gap-3">
        <BrandMark />

        <nav aria-label="Main navigation" className="ml-5 hidden lg:block">
          <ul className="flex items-center gap-0.5">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="rounded-md px-2.5 py-2 text-[13px] font-medium text-muted-foreground transition hover:bg-muted hover:text-foreground"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <form
            action="/products"
            role="search"
            className="hidden h-9 w-52 items-center gap-2 rounded-lg border border-border bg-card px-2.5 transition focus-within:border-primary focus-within:ring-2 focus-within:ring-ring xl:flex"
          >
            <Search className="size-3.5 shrink-0 text-muted-foreground" />
            <label htmlFor="header-search" className="sr-only">
              Search products
            </label>
            <input
              id="header-search"
              name="q"
              placeholder="Search drops..."
              className="w-full bg-transparent text-xs text-foreground outline-none placeholder:text-muted-foreground"
            />
          </form>

          <Link
            href="/wallet"
            prefetch={false}
            title="Demo wallet balance"
            className="hidden h-9 items-center gap-2 rounded-lg border border-border bg-card px-2.5 transition hover:border-primary/50 sm:flex"
          >
            <Wallet className="size-3.5 text-info" />
            <span className="font-sans text-[11px] uppercase tracking-[0.12em] text-muted-foreground">
              Demo
            </span>
            <span className="font-mono text-[13px] tabular-nums text-foreground">
              {formatUsd(balanceUsd)}
            </span>
          </Link>

          <Link
            href="/login"
            prefetch={false}
            className={buttonVariants({
              variant: "ghost",
              size: "sm",
              className: "hidden h-9 rounded-lg px-2.5 text-[13px] sm:inline-flex",
            })}
          >
            Sign in
          </Link>

          <Link
            href="/wallet/topup"
            prefetch={false}
            className={buttonVariants({
              size: "sm",
              className:
                "hidden h-9 gap-1.5 rounded-lg px-3 text-[13px] sm:inline-flex",
            })}
          >
            Top up
            <ArrowUpRight className="size-3.5" />
          </Link>

          <MobileNav balanceUsd={balanceUsd} />
        </div>
      </Container>
    </header>
  );
}
