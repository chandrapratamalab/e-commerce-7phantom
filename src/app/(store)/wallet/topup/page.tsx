import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Container } from "@/components/layout/container";
import { TopupAmountPicker } from "@/components/payment/topup-amount-picker";
import { Skeleton } from "@/components/ui/skeleton";
import { getFeeConfig, getWallet } from "@/lib/data";

export const metadata: Metadata = {
  title: "Top Up Wallet — 7PHANTOM",
  description: "Add funds to your 7PHANTOM vault with crypto and unlock permanent 0% checkout fees.",
  robots: {
    index: false,
    follow: false,
  },
};

async function TopupContent() {
  const [fees, wallet] = await Promise.all([
    getFeeConfig(),
    getWallet("usr_customer"),
  ]);

  return (
    <TopupAmountPicker
      fees={fees}
      currentBalanceUsd={wallet.balanceUsd}
    />
  );
}

function TopupSkeleton() {
  return (
    <div className="grid gap-8 lg:grid-cols-[1.3fr_1fr]">
      <Skeleton className="h-96 w-full rounded-2xl bg-card" />
      <Skeleton className="h-72 w-full rounded-2xl bg-card" />
    </div>
  );
}

export default function TopupPage() {
  return (
    <main className="py-8 md:py-12">
      <Container>
        <div className="mb-6">
          <Link
            href="/wallet"
            className="inline-flex items-center gap-1.5 text-xs text-muted-foreground transition hover:text-foreground"
          >
            <ArrowLeft className="size-3.5" />
            Back to Wallet
          </Link>
          <h1 className="mt-2 font-heading text-3xl font-bold tracking-tight text-foreground md:text-4xl">
            Top up your vault
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Credit your balance with crypto and avoid the 5% direct checkout fee forever.
          </p>
        </div>

        <Suspense fallback={<TopupSkeleton />}>
          <TopupContent />
        </Suspense>
      </Container>
    </main>
  );
}
