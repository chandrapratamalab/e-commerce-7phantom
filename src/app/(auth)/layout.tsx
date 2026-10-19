import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { AuthBrandPanel } from "@/components/auth/auth-brand-panel";
import { BrandMark } from "@/components/layout/brand-mark";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-svh flex-col bg-background">
      <a
        href="#auth-main"
        className="sr-only z-50 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to content
      </a>

      <header className="border-b border-border">
        <div className="mx-auto flex h-16 w-full max-w-[1080px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <BrandMark />
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition hover:text-foreground"
          >
            <ArrowLeft className="size-3.5" />
            Back to store
          </Link>
        </div>
      </header>

      <main id="auth-main" className="flex-1">
        <div className="mx-auto w-full max-w-[1080px] px-4 py-10 sm:px-6 lg:px-8 lg:py-16">
          <p className="mb-6 max-w-md text-sm leading-relaxed text-muted-foreground lg:hidden">
            One account for your wallet, orders, and every delivered code.
          </p>

          <div className="grid gap-6 lg:grid-cols-[1.05fr_0.95fr] lg:items-stretch">
            <AuthBrandPanel />
            <div className="w-full max-w-[440px] justify-self-center lg:max-w-none lg:justify-self-stretch">
              {children}
            </div>
          </div>
        </div>
      </main>

      <footer className="border-t border-border">
        <div className="mx-auto flex w-full max-w-[1080px] flex-col gap-2 px-4 py-5 text-[11px] text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <p>© 2026 7PHANTOM. All rights reserved.</p>
          <p className="flex items-center gap-4">
            <Link
              href="/terms"
              prefetch={false}
              className="transition hover:text-foreground"
            >
              Terms
            </Link>
            <Link
              href="/privacy"
              prefetch={false}
              className="transition hover:text-foreground"
            >
              Privacy
            </Link>
            <span>USD pricing</span>
          </p>
        </div>
      </footer>
    </div>
  );
}
