import { cn } from "cn";

interface SevenMarkProps {
  className?: string;
}

export function SevenMark({ className }: SevenMarkProps) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 200 300"
      className={cn("pointer-events-none", className)}
    >
      <path d="M24 22H176L108 278H64L130 62H24V22Z" fill="currentColor" />
    </svg>
  );
}
