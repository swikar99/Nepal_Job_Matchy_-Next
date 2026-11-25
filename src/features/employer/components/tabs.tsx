import Link from "next/link";
import { cn } from "@/lib/utils";
import { useT } from "#i18n";

/** Filter links, kept in the address. */
export function FilterTabs({ label, base, param = "status", current, tabs }: {
  label: string;
  base: string;
  param?: string;
  current: string;
  tabs: { value: string; label: string; count: number }[];
}) {
  const tr = useT();
  return (
    <nav aria-label={tr(label)} className="-mx-4 mb-6 flex gap-2 overflow-x-auto px-4 py-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0">
      {tabs.map(({ value, label: text, count }) => (
        <Link key={value} href={value ? `${base}?${param}=${encodeURIComponent(value)}` : base} scroll={false} aria-current={value === current ? "page" : undefined}
          className={cn("shrink-0 rounded-full border px-4 py-2.5 font-semibold md:py-2 transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50", value === current ? "border-primary bg-primary text-white" : "bg-card hover:bg-primary-50")}>
          {tr(text)} <span className="tabular-nums opacity-70">{count}</span>
        </Link>
      ))}
    </nav>
  );
}
