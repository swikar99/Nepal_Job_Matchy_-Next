import { cn } from "@/lib/utils";

/** The interlocking rings from the logo, used as a quiet background motif. */
export function Rings({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 320 200" fill="none" aria-hidden className={cn("pointer-events-none absolute", className)}>
      <circle cx="112" cy="100" r="86" stroke="currentColor" strokeWidth="22" />
      <circle cx="208" cy="100" r="86" stroke="currentColor" strokeWidth="22" />
    </svg>
  );
}
