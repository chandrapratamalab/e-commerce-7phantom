"use client";

import { type FormEvent, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, ArrowRight, Loader2, MailCheck } from "lucide-react";
import { AuthPanel } from "@/components/auth/auth-panel";
import { DemoAccess } from "@/components/auth/demo-access";
import { DiscordMark } from "@/components/auth/discord-mark";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { withNext } from "@/lib/auth";

interface RegisterFormProps {
  next: string;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const wait = (ms: number) =>
  new Promise<void>((resolve) => {
    window.setTimeout(resolve, ms);
  });

export function RegisterForm({ next }: RegisterFormProps) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [accepted, setAccepted] = useState(false);
  const [sentEmail, setSentEmail] = useState("");
  const [phase, setPhase] = useState<"form" | "sending" | "sent">("form");
  const [nameError, setNameError] = useState<string | null>(null);
  const [emailError, setEmailError] = useState<string | null>(null);
  const [termsError, setTermsError] = useState<string | null>(null);
  const [cooldown, setCooldown] = useState(0);
  const [resending, setResending] = useState(false);
  const [oauthLoading, setOauthLoading] = useState(false);
  const statusRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (cooldown <= 0) return;

    const timer = window.setInterval(() => {
      setCooldown((seconds) => Math.max(0, seconds - 1));
    }, 1000);

    return () => window.clearInterval(timer);
  }, [cooldown]);

  useEffect(() => {
    if (phase === "sent") {
      statusRef.current?.focus();
    }
  }, [phase]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (phase === "sending") return;

    const nameValue = name.trim();
    const emailValue = email.trim();
    let valid = true;

    if (nameValue.length < 2 || nameValue.length > 40) {
      setNameError("Use 2–40 characters.");
      valid = false;
    } else {
      setNameError(null);
    }

    if (!EMAIL_PATTERN.test(emailValue)) {
      setEmailError("Enter a valid email address, like you@example.com.");
      valid = false;
    } else {
      setEmailError(null);
    }

    if (!accepted) {
      setTermsError("Accept the Terms and Privacy Policy to continue.");
      valid = false;
    } else {
      setTermsError(null);
    }

    if (!valid) return;

    setPhase("sending");
    await wait(700);
    setSentEmail(emailValue);
    setPhase("sent");
    setCooldown(30);
  }

  async function resend() {
    if (cooldown > 0 || resending) return;
    setResending(true);
    await wait(600);
    setResending(false);
    setCooldown(30);
  }

  function useDifferentEmail() {
    setPhase("form");
    setSentEmail("");
    setEmail("");
    setEmailError(null);
    setCooldown(0);
    window.setTimeout(() => {
      document.getElementById("register-email")?.focus();
    }, 0);
  }

  async function continueWithDiscord() {
    if (oauthLoading) return;
    setOauthLoading(true);
    await wait(800);
    router.push(next);
  }

  const isSending = phase === "sending";
  const isSent = phase === "sent";

  return (
    <AuthPanel>
      <h1 className="font-heading text-3xl font-semibold tracking-[-0.02em] text-foreground">
        Create account.
      </h1>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
        One account for your wallet, orders, and every delivered code.
      </p>
      {next !== "/" ? (
        <p className="mt-3 text-xs text-muted-foreground">
          You&apos;ll return to where you left off.
        </p>
      ) : null}

      {isSent ? (
        <div
          ref={statusRef}
          tabIndex={-1}
          role="status"
          aria-live="polite"
          className="mt-6 outline-none"
        >
          <div className="flex items-center gap-3">
            <MailCheck aria-hidden className="size-5 shrink-0 text-success" />
            <h2 className="font-heading text-2xl font-semibold tracking-[-0.02em] text-foreground">
              Check your inbox.
            </h2>
          </div>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            We sent a secure link to{" "}
            <span className="font-mono text-foreground">{sentEmail}</span>.
            Follow it to finish creating your account.
          </p>
          <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
            If it doesn&apos;t arrive, check spam. Demo build: no email is
            actually sent.
          </p>

          <Button
            type="button"
            variant="outline"
            className="mt-5 h-11 w-full gap-2 rounded-lg text-sm"
            onClick={resend}
            disabled={cooldown > 0 || resending}
          >
            {resending ? <Loader2 className="size-4 animate-spin" /> : null}
            {resending
              ? "Sending..."
              : cooldown > 0
                ? `Resend in ${cooldown}s`
                : "Resend link"}
          </Button>

          <button
            type="button"
            onClick={useDifferentEmail}
            className="mt-3 w-full text-center text-sm font-medium text-[#c4b5fd] transition hover:text-foreground"
          >
            Use a different email
          </button>
        </div>
      ) : (
        <>
          <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="register-name"
                className="block text-[13px] font-medium text-foreground"
              >
                Display name
              </label>
              <Input
                id="register-name"
                name="name"
                type="text"
                autoComplete="name"
                placeholder="Alex Rivera"
                value={name}
                onChange={(event) => {
                  setName(event.target.value);
                  if (nameError) setNameError(null);
                }}
                aria-invalid={nameError ? true : undefined}
                aria-describedby={
                  nameError ? "register-name-error" : undefined
                }
                disabled={isSending || oauthLoading}
                className="mt-2 h-11 rounded-lg px-3 text-sm"
              />
              {nameError ? (
                <p
                  id="register-name-error"
                  role="alert"
                  className="mt-2 flex items-start gap-1.5 text-xs text-danger"
                >
                  <AlertCircle className="mt-0.5 size-3.5 shrink-0" />
                  {nameError}
                </p>
              ) : null}
            </div>

            <div>
              <label
                htmlFor="register-email"
                className="block text-[13px] font-medium text-foreground"
              >
                Email address
              </label>
              <Input
                id="register-email"
                name="email"
                type="email"
                inputMode="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value);
                  if (emailError) setEmailError(null);
                }}
                aria-invalid={emailError ? true : undefined}
                aria-describedby={
                  emailError ? "register-email-error" : undefined
                }
                disabled={isSending || oauthLoading}
                className="mt-2 h-11 rounded-lg px-3 text-sm"
              />
              {emailError ? (
                <p
                  id="register-email-error"
                  role="alert"
                  className="mt-2 flex items-start gap-1.5 text-xs text-danger"
                >
                  <AlertCircle className="mt-0.5 size-3.5 shrink-0" />
                  {emailError}
                </p>
              ) : null}
            </div>

            <div className="pt-1">
              <div className="flex items-start gap-2.5">
                <input
                  id="register-terms"
                  name="terms"
                  type="checkbox"
                  checked={accepted}
                  onChange={(event) => {
                    setAccepted(event.target.checked);
                    if (termsError) setTermsError(null);
                  }}
                  aria-invalid={termsError ? true : undefined}
                  aria-describedby={
                    termsError
                      ? "register-terms-error"
                      : "register-terms-links"
                  }
                  className="mt-0.5 size-4 shrink-0 accent-[#8b5cf6]"
                />
                <label
                  htmlFor="register-terms"
                  className="text-xs leading-relaxed text-muted-foreground"
                >
                  I agree to the terms of use.
                </label>
              </div>
              <p
                id="register-terms-links"
                className="mt-1.5 pl-[26px] text-xs leading-relaxed text-muted-foreground"
              >
                Read the{" "}
                <Link
                  href="/terms"
                  prefetch={false}
                  target="_blank"
                  rel="noreferrer"
                  className="text-foreground/70 underline underline-offset-4 hover:text-foreground"
                >
                  Terms
                </Link>{" "}
                and{" "}
                <Link
                  href="/privacy"
                  prefetch={false}
                  target="_blank"
                  rel="noreferrer"
                  className="text-foreground/70 underline underline-offset-4 hover:text-foreground"
                >
                  Privacy Policy
                </Link>
                .
              </p>
              {termsError ? (
                <p
                  id="register-terms-error"
                  role="alert"
                  className="mt-2 flex items-start gap-1.5 text-xs text-danger"
                >
                  <AlertCircle className="mt-0.5 size-3.5 shrink-0" />
                  {termsError}
                </p>
              ) : null}
            </div>

            <Button
              type="submit"
              className="h-11 w-full gap-2 rounded-lg text-sm"
              disabled={isSending || oauthLoading}
              aria-busy={isSending}
            >
              {isSending ? (
                <Loader2 className="size-4 animate-spin" />
              ) : null}
              {isSending ? "Sending link..." : "Create my account"}
              {!isSending ? <ArrowRight className="size-4" /> : null}
            </Button>

            <p className="text-center text-xs leading-relaxed text-muted-foreground">
              We&apos;ll email a secure link. No password needed.
            </p>
          </form>

          <div className="my-5 flex items-center gap-3">
            <span aria-hidden className="h-px flex-1 bg-border" />
            <span className="font-sans text-[11px] uppercase tracking-[0.12em] text-muted-foreground">
              or
            </span>
            <span aria-hidden className="h-px flex-1 bg-border" />
          </div>

          <Button
            type="button"
            variant="outline"
            className="h-11 w-full gap-2 rounded-lg text-sm"
            onClick={continueWithDiscord}
            disabled={oauthLoading || isSending}
            aria-busy={oauthLoading}
          >
            {oauthLoading ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <DiscordMark className="size-4" />
            )}
            {oauthLoading ? "Connecting to Discord..." : "Continue with Discord"}
          </Button>

          <p className="mt-5 text-center text-sm text-muted-foreground">
            Already have an account?{" "}
            <Link
              href={withNext("/login", next)}
              className="font-medium text-[#c4b5fd] transition hover:text-foreground"
            >
              Sign in
            </Link>
          </p>
        </>
      )}

      <DemoAccess next={next} />
    </AuthPanel>
  );
}
