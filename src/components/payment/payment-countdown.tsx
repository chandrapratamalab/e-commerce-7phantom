"use client";

import { useEffect, useState } from "react";
import { Clock } from "lucide-react";

interface PaymentCountdownProps {
  expiresAt: string;
  onExpire?: () => void;
}

export function PaymentCountdown({ expiresAt, onExpire }: PaymentCountdownProps) {
  const [timeLeft, setTimeLeft] = useState<{
    minutes: number;
    seconds: number;
    isExpired: boolean;
  }>({ minutes: 0, seconds: 0, isExpired: false });

  useEffect(() => {
    function calculate() {
      const diff = new Date(expiresAt).getTime() - Date.now();
      if (diff <= 0) {
        setTimeLeft({ minutes: 0, seconds: 0, isExpired: true });
        if (onExpire) onExpire();
        return;
      }

      const totalSeconds = Math.floor(diff / 1000);
      const minutes = Math.floor(totalSeconds / 60);
      const seconds = totalSeconds % 60;
      setTimeLeft({ minutes, seconds, isExpired: false });
    }

    calculate();
    const interval = setInterval(calculate, 1000);
    return () => clearInterval(interval);
  }, [expiresAt, onExpire]);

  if (timeLeft.isExpired) {
    return (
      <div
        role="timer"
        aria-live="polite"
        className="inline-flex items-center gap-1.5 rounded-lg border border-danger/40 bg-danger/10 px-2.5 py-1 font-mono text-xs text-danger"
      >
        <Clock className="size-3.5" />
        Rate Lock Expired
      </div>
    );
  }

  const mm = String(timeLeft.minutes).padStart(2, "0");
  const ss = String(timeLeft.seconds).padStart(2, "0");

  return (
    <div
      role="timer"
      aria-live="polite"
      className="inline-flex items-center gap-1.5 rounded-lg border border-info/30 bg-info/10 px-2.5 py-1 text-xs text-info"
    >
      <Clock className="size-3.5" />
      <span>Rate locked:</span>
      <span className="font-mono font-semibold tabular-nums">
        {mm}:{ss}
      </span>
    </div>
  );
}
