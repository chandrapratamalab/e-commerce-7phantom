import Link from "next/link";
import { ArrowRight, Wallet } from "lucide-react";
import { Container } from "@/components/layout/container";
import { FeeLedger } from "@/components/store/fee-ledger";
import { buttonVariants } from "@/components/ui/button";
import { CRYPTO_ASSETS } from "@/lib/constants";
import type { FeeConfig } from "@/lib/data/types";

interface HeroProps {
  fees: FeeConfig;
}

export function Hero({ fees }: HeroProps) {
  return (
    <section className="relative overflow-hidden border-b border-border bg-background">
      <svg
        aria-hidden
        viewBox="0 0 200 300"
        className="pointer-events-none absolute -right-20 top-1/2 hidden h-[34rem] w-[24rem] -translate-y-1/2 text-foreground/[0.04] lg:block"
      >
        <path
          d="M24 22H176L108 278H64L130 62H24V22Z"
          fill="currentColor"
        />
      </svg>

      <Container className="relative grid items-center gap-14 py-16 lg:grid-cols-[1.02fr_0.98fr] lg:gap-16 lg:py-24">
        <div className="max-w-[640px]">
          <h1 className="font-heading text-[2.45rem] font-semibold leading-[0.96] tracking-[-0.03em] text-foreground sm:text-5xl lg:text-[3.4rem]">
            Level up your game.
            <br />
            <span className="text-primary">Pay with crypto.</span>
          </h1>

          <p className="mt-6 max-w-[52ch] text-base leading-relaxed text-muted-foreground sm:text-lg">
            Instant game keys and in-game currency. Pro boosting handled by our
            team. Top up once and skip the 5% checkout fee.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link
              href="#featured"
              className={buttonVariants({
                size: "lg",
                className: "h-11 gap-2 rounded-lg px-5 text-sm",
              })}
            >
              Browse the store
              <ArrowRight className="size-4" />
            </Link>
            <Link
              href="/wallet/topup"
              prefetch={false}
              className={buttonVariants({
                variant: "outline",
                size: "lg",
                className:
                  "h-11 gap-2 rounded-lg border-border bg-transparent px-5 text-sm",
              })}
            >
              <Wallet className="size-4 text-info" />
              Top up wallet
            </Link>
          </div>

          <div className="mt-10 flex flex-wrap items-center gap-2 border-t border-border pt-4">
            <span className="mr-1 font-sans text-[11px] uppercase tracking-[0.14em] text-foreground/70">
              Priced in USD
            </span>
            {CRYPTO_ASSETS.map((asset) => (
              <span
                key={asset}
                className="rounded-md border border-border px-2 py-1 font-mono text-[11px] uppercase tracking-[0.1em] text-muted-foreground"
              >
                {asset}
              </span>
            ))}
          </div>
        </div>

        <div className="relative w-full lg:justify-self-end">
          <FeeLedger fees={fees} />
        </div>
      </Container>
    </section>
  );
}
