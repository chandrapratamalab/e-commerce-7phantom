import Link from "next/link";
import { ArrowUp } from "lucide-react";
import { BrandMark } from "@/components/layout/brand-mark";
import { Container } from "@/components/layout/container";
import { BRAND, CRYPTO_ASSETS } from "@/lib/constants";

const footerColumns = [
  {
    title: "Store",
    links: [
      { label: "Featured drops", href: "/#featured" },
      { label: "Categories", href: "/#categories" },
      { label: "All products", href: "/products" },
      { label: "Wallet", href: "/wallet" },
    ],
  },
  {
    title: "Support",
    links: [
      { label: "How it works", href: "/#how-it-works" },
      { label: "FAQ", href: "/faq" },
      { label: "Terms", href: "/terms" },
      { label: "Privacy", href: "/privacy" },
    ],
  },
  {
    title: "Account",
    links: [
      { label: "Sign in", href: "/login" },
      { label: "Top up wallet", href: "/wallet/topup" },
      { label: "Order history", href: "/orders" },
      { label: "Fees", href: "/#fees" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-[#07080b]">
      <Container className="pt-12 lg:pt-16">
        <div className="flex items-center justify-between gap-4 border-b border-border pb-6">
          <BrandMark />
          <Link
            href="#top"
            className="inline-flex items-center gap-1.5 font-sans text-[11px] uppercase tracking-[0.14em] text-muted-foreground transition hover:text-foreground"
          >
            Back to top
            <ArrowUp className="size-3.5" />
          </Link>
        </div>

        <div className="grid gap-10 py-10 lg:grid-cols-[1.6fr_repeat(3,1fr)]">
          <div className="max-w-sm">
            <p className="text-sm leading-relaxed text-muted-foreground">
              Instant game keys, in-game currency, and pro boosting. Pay with
              crypto, keep your balance in one wallet, and skip the direct
              checkout fee.
            </p>
            <div className="mt-5 flex flex-wrap gap-1.5">
              {CRYPTO_ASSETS.map((asset) => (
                <span
                  key={asset}
                  className="rounded-md border border-border bg-card px-2 py-1 font-mono text-[11px] font-medium tracking-[0.08em] text-muted-foreground"
                >
                  {asset}
                </span>
              ))}
            </div>
          </div>

          {footerColumns.map((column) => (
            <div key={column.title}>
              <h3 className="font-sans text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
                {column.title}
              </h3>
              <ul className="mt-4 space-y-2.5">
                {column.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      prefetch={false}
                      className="text-sm text-foreground/70 transition hover:text-foreground"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="flex flex-col gap-3 border-t border-border py-6 text-[11px] text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 {BRAND.name}. All rights reserved.</p>
          <p className="font-mono text-[11px] uppercase tracking-[0.12em]">
            Prices in USD · Settlement via NOWPayments
          </p>
        </div>
      </Container>
    </footer>
  );
}
