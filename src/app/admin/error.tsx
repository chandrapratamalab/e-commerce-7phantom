"use client";

import { useEffect } from "react";
import { AlertCircle, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function AdminError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Admin error:", error);
  }, [error]);

  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <div className="max-w-md rounded-2xl border border-danger/40 bg-card p-6 text-center">
        <div className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-danger/10 text-danger">
          <AlertCircle className="size-6" />
        </div>
        <h2 className="mt-4 font-heading text-lg font-bold text-foreground">
          Control Plane Error
        </h2>
        <p className="mt-2 text-xs text-muted-foreground">
          {error.message || "An unexpected error occurred in the ops dashboard."}
        </p>
        <Button
          type="button"
          onClick={() => reset()}
          className="mt-5 h-9 gap-1.5 rounded-xl text-xs font-semibold"
        >
          <RotateCcw className="size-3.5" />
          Retry Operation
        </Button>
      </div>
    </div>
  );
}
