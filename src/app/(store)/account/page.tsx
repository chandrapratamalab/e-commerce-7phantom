import { Suspense } from "react";
import type { Metadata } from "next";
import { Container } from "@/components/layout/container";
import { ProfileCard } from "@/components/account/profile-card";
import { Skeleton } from "@/components/ui/skeleton";
import { adminGetStats, getProfile } from "@/lib/data";

export const metadata: Metadata = {
  title: "Account Settings — 7PHANTOM",
  robots: {
    index: false,
    follow: false,
  },
};

async function AccountContent() {
  const [customerProfile, adminProfile, stats] = await Promise.all([
    getProfile("usr_customer"),
    getProfile("usr_admin"),
    adminGetStats(),
  ]);

  if (!customerProfile) return null;

  return (
    <ProfileCard
      initialProfile={customerProfile}
      adminProfile={adminProfile ?? undefined}
      stats={stats}
    />
  );
}

function AccountSkeleton() {
  return (
    <div className="space-y-6">
      <Skeleton className="h-64 w-full rounded-2xl bg-card" />
      <Skeleton className="h-48 w-full rounded-2xl bg-card" />
    </div>
  );
}

export default function AccountPage() {
  return (
    <main className="py-8 md:py-12">
      <Container>
        <div className="mb-6">
          <h1 className="font-heading text-3xl font-bold tracking-tight text-foreground md:text-4xl">
            Account Settings
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage your credentials, email connection, passwords, and connected accounts.
          </p>
        </div>

        <Suspense fallback={<AccountSkeleton />}>
          <AccountContent />
        </Suspense>
      </Container>
    </main>
  );
}
