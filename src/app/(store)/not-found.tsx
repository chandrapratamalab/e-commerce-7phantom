import Link from "next/link";
import { Container } from "@/components/layout/container";
import { buttonVariants } from "@/components/ui/button";

export default function StoreNotFound() {
  return (
    <section className="py-24">
      <Container className="max-w-xl text-center">
        <h1 className="font-heading text-3xl font-semibold tracking-[-0.02em] text-foreground sm:text-4xl">
          This drop isn&apos;t here.
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          The product may have been removed or the link may be wrong. Browse
          the store for the current drops.
        </p>
        <Link
          href="/"
          className={buttonVariants({
            size: "lg",
            className: "mt-6 h-11 rounded-lg px-5 text-sm",
          })}
        >
          Back to store
        </Link>
      </Container>
    </section>
  );
}
