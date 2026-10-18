import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { Container } from "@/components/layout/container";
import { ProductCard } from "@/components/store/product-card";
import { buttonVariants } from "@/components/ui/button";
import type { ProductWithCategory } from "@/lib/data/types";

interface FeaturedProductsProps {
  products: ProductWithCategory[];
}

export function FeaturedProducts({ products }: FeaturedProductsProps) {
  const [first, second, ...rest] = products;

  return (
    <section id="featured" className="py-16 lg:py-24">
      <Container>
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="font-heading text-3xl font-semibold tracking-[-0.02em] text-foreground sm:text-4xl">
              This week&apos;s drops
            </h2>
            <p className="mt-3 max-w-lg text-sm leading-relaxed text-muted-foreground">
              In-demand keys, currency, and services. Delivered instantly when
              stock allows, handled personally when it does not.
            </p>
          </div>
          <Link
            href="/products"
            prefetch={false}
            className={buttonVariants({
              variant: "outline",
              size: "lg",
              className: "h-10 w-fit gap-2 rounded-lg px-4 text-sm",
            })}
          >
            View all drops
            <ArrowUpRight className="size-4" />
          </Link>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {first ? (
            <div className="sm:col-span-2">
              <ProductCard product={first} size="large" priority />
            </div>
          ) : null}
          {second ? (
            <div className="sm:col-span-2">
              <ProductCard product={second} size="large" />
            </div>
          ) : null}

          {rest.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}

          <Link
            href="/products"
            prefetch={false}
            className="group flex min-h-[220px] flex-col justify-between rounded-[14px] border border-border bg-card p-5 transition-colors hover:border-primary/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span className="font-sans text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
              The full index
            </span>
            <span className="flex items-end justify-between gap-4">
              <span className="font-heading text-2xl font-semibold tracking-[-0.02em] text-foreground">
                View all
                <br />
                drops
              </span>
              <span className="grid size-9 place-items-center rounded-md border border-border text-muted-foreground transition group-hover:border-primary group-hover:bg-primary group-hover:text-primary-foreground">
                <ArrowRight className="size-4" />
              </span>
            </span>
          </Link>

          <div className="flex min-h-[220px] flex-col justify-between rounded-[14px] border border-border bg-card p-5">
            <span className="font-sans text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
              The wallet path
            </span>
            <div>
              <p className="font-heading text-2xl font-semibold tracking-[-0.02em] text-foreground">
                5% <span className="text-muted-foreground">/</span> 3%{" "}
                <span className="text-muted-foreground">/</span>{" "}
                <span className="text-primary">0%</span>
              </p>
              <Link
                href="#fees"
                className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-foreground/75 transition hover:text-foreground"
              >
                See the math
                <ArrowUpRight className="size-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
