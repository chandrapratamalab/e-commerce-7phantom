"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { cn } from "cn";

interface CopyFieldProps {
  label: string;
  value: string;
  className?: string;
}

export function CopyField({ label, value, className }: CopyFieldProps) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback
    }
  }

  return (
    <div className={cn("space-y-1.5", className)}>
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <span>{label}</span>
        {copied ? (
          <span className="flex items-center gap-1 text-[11px] font-medium text-success">
            <Check className="size-3" />
            Copied!
          </span>
        ) : null}
      </div>
      <div className="flex items-center gap-2 rounded-xl border border-border bg-secondary/60 p-1.5 pr-2">
        <span className="flex-1 truncate pl-2 font-mono text-xs text-foreground select-all">
          {value}
        </span>
        <button
          type="button"
          onClick={handleCopy}
          aria-label={`Copy ${label}`}
          className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-border/80 bg-card text-muted-foreground transition hover:border-primary/50 hover:bg-secondary hover:text-foreground"
        >
          {copied ? (
            <Check className="size-3.5 text-success" />
          ) : (
            <Copy className="size-3.5" />
          )}
        </button>
      </div>
    </div>
  );
}
