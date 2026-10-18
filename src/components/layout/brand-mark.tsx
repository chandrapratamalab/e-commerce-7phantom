import Link from "next/link";
import { cn } from "cn";
import { BRAND } from "@/lib/constants";

interface BrandMarkProps {
  href?: string;
  className?: string;
}

export function BrandMark({ href = "/", className }: BrandMarkProps) {
  const initial = BRAND.name.slice(0, 1);
  const wordmark = BRAND.name.slice(1);

  return (
    <Link
      href={href}
      aria-label={`${BRAND.name} home`}
      className={cn("flex shrink-0 items-center gap-2.5", className)}
    >
      <span className="brand-shard grid size-8 place-items-center bg-primary font-heading text-[15px] font-bold text-primary-foreground">
        {initial}
      </span>
      <span className="font-heading text-[17px] font-semibold tracking-[-0.02em] text-foreground">
        {wordmark}
      </span>
    </Link>
  );
}
