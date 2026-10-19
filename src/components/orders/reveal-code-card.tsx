"use client";

import { useState } from "react";
import { Check, Copy, Eye, KeyRound, ShieldAlert } from "lucide-react";
import { revealCodeAction } from "@/actions/orders";
import { Button } from "@/components/ui/button";
import type { DeliveredCode } from "@/lib/data/types";
import { cn } from "cn";

interface RevealCodeCardProps {
  orderId: string;
  codes: DeliveredCode[];
  isOnHold?: boolean;
}

export function RevealCodeCard({
  orderId,
  codes,
  isOnHold = false,
}: RevealCodeCardProps) {
  const [revealedMap, setRevealedMap] = useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {};
    codes.forEach((c) => {
      if (c.revealed) initial[c.id] = c.revealed;
    });
    return initial;
  });

  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [loadingId, setLoadingId] = useState<string | null>(null);

  async function handleReveal(codeId: string) {
    if (revealedMap[codeId]) return;
    setLoadingId(codeId);
    try {
      const res = await revealCodeAction(orderId, codeId);
      if (res.ok) {
        setRevealedMap((prev) => ({ ...prev, [codeId]: res.revealed }));
      }
    } finally {
      setLoadingId(null);
    }
  }

  async function handleCopy(codeId: string, text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(codeId);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      // Fallback
    }
  }

  if (isOnHold) {
    return (
      <div className="rounded-2xl border border-danger/40 bg-danger/10 p-5">
        <div className="flex items-start gap-3">
          <ShieldAlert className="size-5 shrink-0 text-danger" />
          <div>
            <h4 className="font-heading text-sm font-semibold text-danger">
              Codes Locked — Security Hold Active
            </h4>
            <p className="mt-1 text-xs text-muted-foreground">
              Delivered license keys remain cryptographically locked while your payment is
              under manual AML compliance review. Once approved by an operator,
              they will be revealed here.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-border bg-card p-6">
      <div className="flex items-center gap-2">
        <span className="flex size-7 items-center justify-center rounded-lg border border-border bg-secondary text-primary">
          <KeyRound className="size-4" />
        </span>
        <h3 className="font-heading text-base font-semibold text-foreground">
          Your Access Keys ({codes.length})
        </h3>
      </div>
      <p className="mt-1 text-xs text-muted-foreground">
        Click reveal to unmask your key or activation token. Keep your codes private.
      </p>

      <div className="mt-4 space-y-3">
        {codes.map((item, idx) => {
          const secret = revealedMap[item.id];
          const isRevealed = Boolean(secret);
          const isCopied = copiedId === item.id;
          const isLoading = loadingId === item.id;

          return (
            <div
              key={item.id}
              className={cn(
                "flex flex-col items-start justify-between gap-3 rounded-xl border p-3.5 sm:flex-row sm:items-center",
                isRevealed
                  ? "border-primary/40 bg-primary/5"
                  : "border-border bg-secondary/40",
              )}
            >
              <div className="min-w-0 flex-1">
                <span className="text-[11px] font-mono text-muted-foreground">
                  Key #{idx + 1}
                </span>
                <p className="mt-0.5 font-mono text-sm font-semibold tracking-wider text-foreground select-all">
                  {isRevealed ? secret : item.masked}
                </p>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                {!isRevealed ? (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={isLoading}
                    onClick={() => handleReveal(item.id)}
                    className="h-8 gap-1.5 rounded-lg border-primary/50 text-xs text-primary hover:bg-primary hover:text-primary-foreground"
                  >
                    <Eye className="size-3.5" />
                    {isLoading ? "Decrypting..." : "Reveal Key"}
                  </Button>
                ) : (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => handleCopy(item.id, secret)}
                    className="h-8 gap-1.5 rounded-lg text-xs"
                  >
                    {isCopied ? (
                      <>
                        <Check className="size-3.5 text-success" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="size-3.5" />
                        Copy Key
                      </>
                    )}
                  </Button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
