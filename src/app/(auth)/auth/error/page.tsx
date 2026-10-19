import type { Metadata } from "next";
import Link from "next/link";
import { AlertTriangle, ArrowRight } from "lucide-react";
import { AuthPanel } from "@/components/auth/auth-panel";
import { buttonVariants } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Link expired",
  description: "Request a fresh 7PHANTOM sign-in link.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function AuthErrorPage() {
  return (
    <AuthPanel>
      <div className="flex items-center gap-3">
        <AlertTriangle aria-hidden className="size-5 shrink-0 text-danger" />
        <h1 className="font-heading text-3xl font-semibold tracking-[-0.02em] text-foreground">
          That link expired.
        </h1>
      </div>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
        This sign-in link is no longer valid. Request a fresh one and try again.
      </p>

      <Link
        href="/login"
        className={buttonVariants({
          size: "lg",
          className: "mt-6 h-11 w-full gap-2 rounded-lg text-sm",
        })}
      >
        Back to sign in
        <ArrowRight className="size-4" />
      </Link>

      <p className="mt-4 text-center text-sm text-muted-foreground">
        New here?{" "}
        <Link
          href="/register"
          className="font-medium text-[#c4b5fd] transition hover:text-foreground"
        >
          Create an account
        </Link>
      </p>
    </AuthPanel>
  );
}
