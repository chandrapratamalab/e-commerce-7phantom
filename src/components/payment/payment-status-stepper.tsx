import { Check, Clock3, Loader2 } from "lucide-react";
import type { PaymentStatus } from "@/lib/data/types";
import { cn } from "cn";

interface PaymentStatusStepperProps {
  status: PaymentStatus;
}

export function PaymentStatusStepper({ status }: PaymentStatusStepperProps) {
  const isWaiting = status === "waiting" || status === "created";
  const isConfirming = status === "confirming";
  const isPaid = status === "confirmed" || status === "finished";

  const steps = [
    {
      id: "waiting",
      label: "Waiting for payment",
      desc: "Awaiting broadcast",
      state: isWaiting ? "current" : isConfirming || isPaid ? "completed" : "idle",
    },
    {
      id: "confirming",
      label: "Confirming on-chain",
      desc: "Network blocks",
      state: isConfirming ? "current" : isPaid ? "completed" : "idle",
    },
    {
      id: "paid",
      label: "Payment confirmed",
      desc: "Ready for delivery",
      state: isPaid ? "completed" : "idle",
    },
  ];

  return (
    <div className="w-full">
      <div className="grid grid-cols-3 gap-2">
        {steps.map((step) => (
          <div
            key={step.id}
            className={cn(
              "flex flex-col items-center rounded-xl border p-2.5 text-center transition",
              step.state === "completed"
                ? "border-success/30 bg-success/5 text-success"
                : step.state === "current"
                  ? "border-primary/50 bg-primary/10 text-primary"
                  : "border-border/60 bg-secondary/30 text-muted-foreground",
            )}
          >
            <div className="flex size-6 items-center justify-center rounded-full">
              {step.state === "completed" ? (
                <Check className="size-3.5" />
              ) : step.state === "current" ? (
                <Loader2 className="size-3.5 animate-spin" />
              ) : (
                <Clock3 className="size-3.5" />
              )}
            </div>
            <p className="mt-1 text-[11px] font-semibold leading-tight">
              {step.label}
            </p>
            <p className="hidden text-[10px] opacity-75 sm:block">{step.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
