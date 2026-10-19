import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginForm } from "@/components/auth/login-form";
import { AuthSkeleton } from "@/components/auth/auth-skeleton";
import { safeNextPath } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to 7PHANTOM with a secure email link or Discord.",
  robots: {
    index: false,
    follow: false,
  },
};

interface LoginPageProps {
  searchParams: Promise<{ next?: string | string[] }>;
}

async function LoginContent({ searchParams }: LoginPageProps) {
  const params = await searchParams;
  return <LoginForm next={safeNextPath(params.next)} />;
}

export default function LoginPage({ searchParams }: LoginPageProps) {
  return (
    <Suspense fallback={<AuthSkeleton />}>
      <LoginContent searchParams={searchParams} />
    </Suspense>
  );
}
