"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import { X } from "lucide-react";
import { Container } from "@/components/layout/container";

const STORAGE_KEY = "7phantom:announcement-dismissed";
const listeners = new Set<() => void>();

function subscribe(callback: () => void) {
  listeners.add(callback);
  window.addEventListener("storage", callback);

  return () => {
    listeners.delete(callback);
    window.removeEventListener("storage", callback);
  };
}

function getSnapshot() {
  return window.localStorage.getItem(STORAGE_KEY) === "1";
}

function getServerSnapshot() {
  return false;
}

const fees = [
  { label: "Direct", value: "+5%" },
  { label: "Top-up", value: "+3%" },
  { label: "Wallet", value: "0%" },
];

export function AnnouncementBar() {
  const dismissed = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot,
  );

  if (dismissed) {
    return null;
  }

  function dismiss() {
    window.localStorage.setItem(STORAGE_KEY, "1");
    listeners.forEach((listener) => listener());
  }

  return (
    <div className="relative border-b border-border bg-[#0b0d12]">
      <Container className="flex h-9 items-center gap-3 pr-9">
        <span className="hidden shrink-0 font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground sm:inline">
          Fee schedule
        </span>
        <span className="hidden h-3 w-px bg-border sm:block" />

        <Link
          href="#fees"
          className="flex min-w-0 items-center gap-3 font-mono text-[11px] uppercase tracking-[0.12em] text-muted-foreground transition hover:text-foreground sm:gap-5"
        >
          {fees.map((fee) => (
            <span key={fee.label} className="flex items-center gap-1.5">
              <span>{fee.label}</span>
              <span
                className={
                  fee.value === "0%" ? "text-info" : "text-foreground/80"
                }
              >
                {fee.value}
              </span>
            </span>
          ))}
        </Link>

        <span className="ml-auto hidden font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground md:inline">
          USD pricing
        </span>

        <button
          type="button"
          onClick={dismiss}
          aria-label="Dismiss fee schedule"
          className="absolute right-3 top-1/2 grid size-6 -translate-y-1/2 place-items-center rounded-md text-muted-foreground transition hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <X className="size-3.5" />
        </button>
      </Container>
    </div>
  );
}
