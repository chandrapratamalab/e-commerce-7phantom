import Link from "next/link";
import { Container } from "@/components/layout/container";
import { buttonVariants } from "@/components/ui/button";
import type { ProductWithCategory } from "@/lib/data/types";
import { formatUsd } from "@/lib/format";

export function ProductMobileBuyBar({
  product,
}: {
  product: ProductWithCategory;
}) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-background lg:hidden">
      <Container className="flex items-center justify-between gap-4 py-3">
        <div>
          <p className="font-sans text-[11px] uppercase tracking-[0.12em] text-muted-foreground">
            From
          </p>
          <p className="font-mono text-base font-medium tabular-nums text-foreground">
            {formatUsd(product.priceUsd)}
          </p>
        </div>

        <Link
          href="#buy-panel"
          className={buttonVariants({
            size: "lg",
            className: "h-10 rounded-lg px-4 text-sm",
          })}
        >
          Choose options
        </Link>
      </Container>
    </div>
  );
}
