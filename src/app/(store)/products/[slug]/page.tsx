import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cn } from "cn";
import { Clock3, ShieldCheck, Zap } from "lucide-react";
import { Container } from "@/components/layout/container";
import { BuyPanel } from "@/components/store/buy-panel";
import { ProductCard } from "@/components/store/product-card";
import { ProductMobileBuyBar } from "@/components/store/product-mobile-buy-bar";
import { buttonVariants } from "@/components/ui/button";
import { BRAND, SITE_URL } from "@/lib/constants";
import {
  getDemoAccount,
  getFeeConfig,
  getProduct,
  getProducts,
  getRelatedProducts,
} from "@/lib/data";
import { formatUsd } from "@/lib/format";

interface ProductPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const products = await getProducts();
  return products.map((product) => ({ slug: product.slug }));
}

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProduct(slug);

  if (!product) {
    return { title: "Product not found" };
  }

  return {
    title: product.name,
    description: product.description,
    alternates: { canonical: `/products/${product.slug}` },
    openGraph: {
      type: "website",
      title: product.name,
      description: product.description,
      url: `${SITE_URL}/products/${product.slug}`,
      images: [
        {
          url: `${SITE_URL}${product.mediaUrls[0]}`,
          alt: product.name,
        },
      ],
    },
  };
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const product = await getProduct(slug);

  if (!product) {
    notFound();
  }

  const [fees, account, related] = await Promise.all([
    getFeeConfig(),
    getDemoAccount(),
    getRelatedProducts(product.categoryId, product.slug),
  ]);

  const isService = product.productType === "service";
  const isInstant = product.deliveryMethod === "auto";
  const stock = product.stockAvailable;
  const isOutOfStock = stock === 0;
  const isLowStock = stock !== null && stock > 0 && stock <= 10;

  const stockLabel = isService
    ? "Made to order"
    : isOutOfStock
      ? "Out of stock"
      : isLowStock
        ? `Only ${stock} left`
        : stock !== null
          ? `${stock} in stock`
          : "Available";

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    image: [`${SITE_URL}${product.mediaUrls[0]}`],
    sku: product.id,
    brand: {
      "@type": "Brand",
      name: BRAND.name,
    },
    offers: {
      "@type": "Offer",
      priceCurrency: "USD",
      price: product.priceUsd,
      availability: isService
        ? "https://schema.org/MadeToOrder"
        : isOutOfStock
          ? "https://schema.org/OutOfStock"
          : "https://schema.org/InStock",
      url: `${SITE_URL}/products/${product.slug}`,
    },
  };

  return (
    <div className="pb-24 lg:pb-0">
      <Container className="py-8 lg:py-12">
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-2 font-sans text-[11px] uppercase tracking-[0.1em] text-muted-foreground"
        >
          <Link href="/" className="transition hover:text-foreground">
            Store
          </Link>
          <span aria-hidden>/</span>
          <Link
            href="/products"
            prefetch={false}
            className="transition hover:text-foreground"
          >
            All products
          </Link>
          <span aria-hidden>/</span>
          <Link
            href={`/products?category=${product.category.slug}`}
            prefetch={false}
            className="transition hover:text-foreground"
          >
            {product.category.name}
          </Link>
          {product.subCategory?.name || product.gameName ? (
            <>
              <span aria-hidden>/</span>
              <span className="text-info font-medium">
                {product.subCategory?.name || product.gameName}
              </span>
            </>
          ) : null}
          <span aria-hidden>/</span>
          <span className="max-w-[18ch] truncate text-foreground/80 sm:max-w-none">
            {product.name}
          </span>
        </nav>

        <div className="mt-6 grid gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12">
          <div className="lg:sticky lg:top-24 lg:self-start">
            <div className="relative aspect-[4/3] overflow-hidden rounded-[14px] border border-border bg-card">
              <Image
                src={product.mediaUrls[0]}
                alt={product.name}
                fill
                priority
                unoptimized
                sizes="(max-width: 1024px) 100vw, 55vw"
                className={cn(
                  "object-cover",
                  isOutOfStock && "opacity-50 grayscale",
                )}
              />
            </div>

            <div className="mt-3 grid grid-cols-3 gap-px bg-border">
              <div className="bg-background p-3">
                <p className="font-sans text-[11px] uppercase tracking-[0.12em] text-muted-foreground">
                  Delivery
                </p>
                <p
                  className={cn(
                    "mt-1 text-xs",
                    isService
                      ? "text-warning"
                      : isInstant
                        ? "text-success"
                        : "text-warning",
                  )}
                >
                  {isService
                    ? "Made to order"
                    : isInstant
                      ? "Instant"
                      : "Manual"}
                </p>
              </div>
              <div className="bg-background p-3">
                <p className="font-sans text-[11px] uppercase tracking-[0.12em] text-muted-foreground">
                  Compliance
                </p>
                <p className="mt-1 flex items-center gap-1.5 text-xs text-info">
                  <ShieldCheck aria-hidden className="size-3.5" />
                  AML
                </p>
              </div>
              <div className="bg-background p-3">
                <p className="font-sans text-[11px] uppercase tracking-[0.12em] text-muted-foreground">
                  Pricing
                </p>
                <p className="mt-1 text-xs text-foreground/80">USD · Crypto</p>
              </div>
            </div>
          </div>

          <div>
            <h1 className="max-w-[18ch] font-heading text-4xl font-semibold leading-[0.98] tracking-[-0.03em] text-foreground sm:text-5xl">
              {product.name}
            </h1>

            <p className="mt-2 font-sans text-[11px] uppercase tracking-[0.12em] text-muted-foreground">
              {product.category.name}
              {product.subCategory?.name || product.gameName
                ? ` · ${product.subCategory?.name || product.gameName}`
                : ""}
              {" · "}
              {product.productCategoryType || (isService ? "Service" : "Digital goods")}
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-2.5">
              <span className="font-mono text-3xl font-medium tabular-nums text-foreground">
                {formatUsd(product.priceUsd)}
              </span>

              <span
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-md border px-2 py-1 font-sans text-[11px] uppercase tracking-[0.1em]",
                  isInstant
                    ? "border-success/30 text-success"
                    : "border-warning/30 text-warning",
                )}
              >
                {isInstant ? (
                  <Zap aria-hidden className="size-3" />
                ) : (
                  <Clock3 aria-hidden className="size-3" />
                )}
                {isService
                  ? "Made to order"
                  : isInstant
                    ? "Instant"
                    : "Manual"}
              </span>

              <span
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-md border px-2 py-1 font-sans text-[11px] uppercase tracking-[0.1em]",
                  isOutOfStock
                    ? "border-danger/30 text-danger"
                    : isLowStock
                      ? "border-warning/30 text-warning"
                      : "border-border text-muted-foreground",
                )}
              >
                {stockLabel}
              </span>
            </div>

            <p className="mt-4 max-w-prose text-sm leading-relaxed text-muted-foreground">
              {product.description}
            </p>

            <p className="mt-4 font-sans text-[11px] uppercase tracking-[0.12em] text-muted-foreground">
              USD pricing · AML-screened · Crypto-only settlement
            </p>

            <div className="mt-6 lg:sticky lg:top-24">
              <BuyPanel
                product={product}
                fees={fees}
                balanceUsd={account.walletBalanceUsd}
              />
            </div>
          </div>
        </div>

        <section className="mt-16 grid gap-8 border-t border-border pt-8 lg:grid-cols-[0.8fr_1.2fr]">
          <h2 className="font-heading text-2xl font-semibold tracking-[-0.02em] text-foreground">
            What you get
          </h2>
          <div className="grid gap-6 sm:grid-cols-2">
            <div className="border-t border-border pt-4">
              <h3 className="text-sm font-medium text-foreground">
                {isService ? "Handled by the team" : "Delivered after payment"}
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                {isService
                  ? "Your service enters the manual queue and the team moves it forward with updates in your order."
                  : "Codes and account handoffs appear in your order after payment is confirmed."}
              </p>
            </div>
            <div className="border-t border-border pt-4">
              <h3 className="text-sm font-medium text-foreground">
                One place for proof
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                Every order, payment status, and delivered code stays attached
                to your account.
              </p>
            </div>
            <div className="border-t border-border pt-4">
              <h3 className="text-sm font-medium text-foreground">
                Fees shown first
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                Direct crypto carries {fees.feeDirectPercent}%. Wallet top-up
                carries {fees.feeTopupPercent}%; wallet checkout carries 0%.
              </p>
            </div>
            <div className="border-t border-border pt-4">
              <h3 className="text-sm font-medium text-foreground">
                USD, crypto settlement
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                Prices are fixed in USD. Payment is crypto-only through the
                store&apos;s settlement provider.
              </p>
            </div>
          </div>
        </section>

        {related.length > 0 ? (
          <section className="mt-16">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h2 className="font-heading text-2xl font-semibold tracking-[-0.02em] text-foreground">
                  More drops
                </h2>
                <p className="mt-2 text-sm text-muted-foreground">
                  Keep the session going with another pick from the vault.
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
              </Link>
            </div>

            <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {related.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          </section>
        ) : null}
      </Container>

      <ProductMobileBuyBar product={product} />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
    </div>
  );
}
