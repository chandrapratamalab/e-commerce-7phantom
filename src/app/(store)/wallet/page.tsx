import { Suspense } from "react";
import type { Metadata } from "next";
import { Container } from "@/components/layout/container";
import { LedgerTable } from "@/components/wallet/ledger-table";
import { TopupBanner } from "@/components/wallet/topup-banner";
import { WalletBalanceCard } from "@/components/wallet/wallet-balance-card";
import { Skeleton } from "@/components/ui/skeleton";
import { getFeeConfig, getPendingTopup, getWallet } from "@/lib/data";

export const metadata: Metadata = {
  title: "Wallet & Ledger — 7PHANTOM",
  description: "View your personal vault balance, top-up fees, and complete transaction history.",
  robots: {
    index: false,
    follow: false,
  },
};

async function WalletContent() {
  const [wallet, fees, pendingTopup] = await Promise.all([
    getWallet("usr_customer"),
    getFeeConfig(),
    getPendingTopup("usr_customer"),
  ]);

  return (
    <>
      {pendingTopup ? <TopupBanner order={pendingTopup} /> : null}

      <WalletBalanceCard
        balanceUsd={wallet.balanceUsd}
        topupFeePercent={fees.feeTopupPercent}
        directFeePercent={fees.feeDirectPercent}
      />

      <LedgerTable transactions={wallet.transactions} />
    </>
  );
}

function WalletSkeleton() {
  return (
    <div className="space-y-6">
      <Skeleton className="h-64 w-full rounded-2xl bg-card" />
      <Skeleton className="h-96 w-full rounded-2xl bg-card" />
    </div>
  );
}

export default function WalletPage() {
  return (
    <main className="py-8 md:py-12">
      <Container>
        <div className="mb-6">
          <p className="font-mono text-xs uppercase tracking-[0.16em] text-info">
            Liquidity & Settlement
          </p>
          <h1 className="mt-1 font-heading text-3xl font-bold tracking-tight text-foreground md:text-4xl">
            Wallet & Ledger
          </h1>
        </div>

        <Suspense fallback={<WalletSkeleton />}>
          <WalletContent />
        </Suspense>
      </Container>
    </main>
  );
}
