import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Clock3, Flame, Zap } from "lucide-react";
import type { ProductWithCategory } from "@/lib/data/types";
import { formatUsd } from "@/lib/format";
import { cn } from "cn";

interface ProductCardProps {
  product: ProductWithCategory;
  priority?: boolean;
  size?: "large" | "small";
  bestSeller?: boolean;
}

export function ProductCard({
  product,
  priority,
  size = "small",
  bestSeller = false,
}: ProductCardProps) {
  const isLarge = size === "large";
  const isOutOfStock = product.stockAvailable === 0;
  const isLowStock =
    product.stockAvailable !== null &&
    product.stockAvailable > 0 &&
    product.stockAvailable <= 10;
  const isInstant = product.deliveryMethod === "auto";

  const stockLabel = isOutOfStock
    ? "Sold out"
    : isLowStock
      ? `Only ${product.stockAvailable} left`
      : product.stockAvailable !== null
        ? `Stock ${product.stockAvailable}`
        : null;

  return (
    <Link
      href={`/products/${product.slug}`}
      prefetch={false}
      className="group relative flex h-full flex-col overflow-hidden rounded-[14px] border border-border bg-card transition-colors duration-200 hover:border-primary/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <div
        className={cn(
          "relative overflow-hidden border-b border-border",
          isLarge ? "aspect-[16/9]" : "aspect-[4/3]",
        )}
      >
        <Image
          src={product.mediaUrls[0]}
          alt={product.name}
          fill
          sizes={
            isLarge
              ? "(max-width: 640px) 100vw, (max-width: 1024px) 100vw, 50vw"
              : "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          }
          priority={priority}
          unoptimized
          className={cn(
            "object-cover transition duration-500 group-hover:scale-[1.025]",
            isOutOfStock && "opacity-45 grayscale",
          )}
        />

        <span className="absolute left-3 top-3 inline-flex items-center gap-1 border border-white/15 bg-[#08090d]/90 px-2 py-1 font-sans text-[11px] uppercase tracking-[0.1em] text-foreground">
          {isInstant ? (
            <Zap className="size-3 text-success" />
          ) : (
            <Clock3 className="size-3 text-warning" />
          )}
          {isInstant ? "Instant" : "Manual"}
        </span>

        {stockLabel ? (
          <span
            className={cn(
              "absolute right-3 top-3 bg-[#08090d]/90 px-2 py-1 font-sans text-[11px] uppercase tracking-[0.1em] tabular-nums",
              isOutOfStock
                ? "text-danger"
                : isLowStock
                  ? "text-warning"
                  : "text-muted-foreground",
            )}
          >
            {stockLabel}
          </span>
        ) : null}
      </div>

      <div className={cn("flex flex-1 flex-col p-4", isLarge && "p-5")}>
        <h3
          className={cn(
            "line-clamp-2 font-heading font-medium leading-snug text-foreground",
            isLarge ? "text-xl" : "text-sm",
            isOutOfStock && "text-foreground/60",
          )}
        >
          {product.name}
        </h3>
        <p className="mt-1 font-sans text-[11px] uppercase tracking-[0.12em] text-muted-foreground">
          {product.gameName || product.subCategory?.name
            ? `${product.gameName || product.subCategory?.name} · ${product.category.name}`
            : product.category.name}
        </p>

        {bestSeller ? (
          <span className="mt-2 inline-flex w-fit items-center gap-1 rounded border border-primary/30 bg-primary/[0.07] px-1.5 py-0.5 font-sans text-[11px] uppercase tracking-[0.1em] text-foreground">
            <Flame aria-hidden className="size-3 text-primary" />
            Best seller
          </span>
        ) : null}

        {isLarge ? (
          <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
            {product.description}
          </p>
        ) : null}

        <div className="mt-auto flex items-end justify-between gap-3 pt-4">
          <p
            className={cn(
              "font-mono font-medium tabular-nums text-foreground",
              isLarge ? "text-lg" : "text-sm",
            )}
          >
            {formatUsd(product.priceUsd)}
          </p>

          <span className="grid size-8 place-items-center rounded-md border border-border text-muted-foreground transition group-hover:border-primary group-hover:bg-primary group-hover:text-primary-foreground">
            <ArrowUpRight className="size-3.5" />
          </span>
        </div>
      </div>
    </Link>
  );
}
