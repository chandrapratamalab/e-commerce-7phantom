import type { Metadata } from "next";
import { Suspense } from "react";
import { RegisterForm } from "@/components/auth/register-form";
import { AuthSkeleton } from "@/components/auth/auth-skeleton";
import { safeNextPath } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Create account",
  description:
    "Create a 7PHANTOM account for your wallet, orders, and delivered codes.",
  robots: {
    index: false,
    follow: false,
  },
};

interface RegisterPageProps {
  searchParams: Promise<{ next?: string | string[] }>;
}

async function RegisterContent({ searchParams }: RegisterPageProps) {
  const params = await searchParams;
  return <RegisterForm next={safeNextPath(params.next)} />;
}

export default function RegisterPage({ searchParams }: RegisterPageProps) {
  return (
    <Suspense fallback={<AuthSkeleton />}>
      <RegisterContent searchParams={searchParams} />
    </Suspense>
  );
}
