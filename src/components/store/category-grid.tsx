import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Container } from "@/components/layout/container";
import { buttonVariants } from "@/components/ui/button";
import type { Category } from "@/lib/data/types";
import { formatNumber } from "@/lib/format";

interface CategoryGridProps {
  categories: Category[];
}

export function CategoryGrid({ categories }: CategoryGridProps) {
  return (
    <section id="categories" className="py-16 lg:py-20">
      <Container>
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="font-heading text-3xl font-semibold tracking-[-0.02em] text-foreground sm:text-4xl">
              Shop by category
            </h2>
            <p className="mt-3 max-w-lg text-sm leading-relaxed text-muted-foreground">
              Six ways into the vault — every price in USD, every fee visible
              before you commit.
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
            All products
            <ArrowUpRight className="size-4" />
          </Link>
        </div>

        <div className="mt-10 grid grid-cols-1 border-t border-border sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((category) => (
            <Link
              key={category.id}
              href={`/products?category=${category.slug}`}
              prefetch={false}
              className="group flex items-center gap-4 border-b border-border py-4 pr-2 transition-colors hover:bg-card/70 sm:px-4"
            >
              <span className="relative h-12 w-16 shrink-0 overflow-hidden rounded-md border border-border bg-card">
                <Image
                  src={`/mock/categories/${category.slug}.svg`}
                  alt=""
                  fill
                  sizes="64px"
                  unoptimized
                  className="object-cover transition duration-500 group-hover:scale-105"
                />
              </span>

              <span className="min-w-0">
                <span className="block truncate font-heading text-base font-medium text-foreground">
                  {category.name}
                </span>
                <span className="mt-0.5 block font-sans text-[11px] uppercase tracking-[0.12em] text-muted-foreground tabular-nums">
                  {formatNumber(category.productCount)} products
                </span>
              </span>

              <span className="ml-auto grid size-8 shrink-0 place-items-center rounded-md border border-border text-muted-foreground transition group-hover:border-primary group-hover:bg-primary group-hover:text-primary-foreground">
                <ArrowUpRight className="size-3.5" />
              </span>
            </Link>
          ))}
        </div>
      </Container>
    </section>
  );
}
