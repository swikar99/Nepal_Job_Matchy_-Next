import Image from "next/image";
import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { Rings } from "@/components/marketing/rings";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { useT } from "#i18n";

const BANNERS = {
  navy: "bg-stage text-white [--lead:var(--color-primary-100)]",
  blue: "bg-primary-500 text-white [--lead:#fff]",
  sky: "bg-matchy-sky text-primary-900 [--lead:var(--color-primary-900)]",
  yellow: "bg-accent text-primary-900 [--lead:var(--color-primary-900)]",
};

/** The coloured banner at the top of each dashboard page. */
export function PageTitle({ title, lead, children, tone = "navy", mascot = true }: { title: string; lead?: string; children?: React.ReactNode; tone?: keyof typeof BANNERS; mascot?: boolean }) {
  const tr = useT();
  return (
    <header className={cn("relative isolate mb-8 overflow-hidden rounded-[2rem] shadow-lift", BANNERS[tone])}>
      <Rings className="-top-20 -right-24 -z-10 w-[30rem] opacity-10" />
      <div className="flex items-end justify-between gap-6">
        <div className="min-w-0 p-7 sm:p-10">
          <h1 className="font-heading text-4xl leading-[1.05] font-bold tracking-[-0.025em] text-balance break-words sm:text-5xl">{tr(title)}</h1>
          {lead && <p className="mt-3 max-w-xl text-lg text-pretty text-[var(--lead)]">{tr(lead)}</p>}
          {children && <div className="mt-6 flex flex-wrap gap-3">{children}</div>}
        </div>
        {mascot && <Image src="/images/mascot.webp" alt="" width={700} height={700} loading="eager" className="mr-8 mb-4 w-36 shrink-0 self-end max-md:hidden xl:w-44" />}
      </div>
    </header>
  );
}

const TILES = ["bg-primary-500 text-white", "bg-matchy-sky text-primary-900", "bg-accent text-primary-900", "bg-primary-900 text-white"];
type Stat = { label: string; value: number | undefined; href: string; icon: LucideIcon };

export function StatTiles({ stats }: { stats: Stat[] }) {
  const tr = useT();
  return (
    <ul className="grid grid-cols-2 gap-4 xl:grid-cols-4">
      {stats.map(({ label, value, href, icon: Icon }, i) => (
        <li key={label}>
          <Link href={href} className={cn("group relative isolate block h-full overflow-hidden rounded-3xl p-5 shadow-soft transition-[box-shadow,translate] duration-300 outline-none hover:-translate-y-1 hover:shadow-lift focus-visible:ring-4 focus-visible:ring-ring/60 motion-reduce:transition-none motion-reduce:hover:translate-y-0 sm:p-6", TILES[i % TILES.length])}>
            <Icon aria-hidden strokeWidth={1.5} className="absolute -right-4 -bottom-5 -z-10 size-28 opacity-20 transition-transform duration-500 group-hover:scale-110 motion-reduce:transition-none" />
            <span className="block font-heading text-5xl font-bold tracking-tight tabular-nums sm:text-6xl">{value ?? "–"}</span>
            <span className="mt-2 block text-[1.05rem] font-medium">{tr(label)}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** A match score, drawn as a ring. */
export function ScoreRing({ value, size = 64 }: { value: number; size?: number }) {
  const tr = useT();
  const shown = Math.min(100, Math.max(0, value));
  return (
    <span className="relative flex shrink-0 items-center justify-center rounded-full" style={{ width: size, height: size, background: `conic-gradient(var(--color-accent) ${shown}%, var(--color-primary-100) 0)` }}>
      <span className="absolute inset-[6px] rounded-full bg-card" />
      <span className="relative font-heading font-bold tabular-nums" style={{ fontSize: size * 0.27 }}>{shown}%<span className="sr-only">{" "}{tr("match")}</span></span>
    </span>
  );
}

/** A section heading with a coloured icon. */
export function SectionTitle({ icon: Icon, children, tone = 0 }: { icon: LucideIcon; children: React.ReactNode; tone?: number }) {
  return (
    <h2 className="flex items-center gap-3.5 font-heading text-2xl font-bold tracking-tight">
      <span aria-hidden className={cn("flex size-11 shrink-0 items-center justify-center rounded-2xl", TILES[tone % TILES.length])}><Icon className="size-5" /></span>
      {children}
    </h2>
  );
}

export const Card = ({ className, ...props }: React.ComponentProps<"section">) => (
  <section className={cn("rounded-3xl border bg-card p-6 shadow-soft sm:p-8", className)} {...props} />
);

export function Empty({ title, text, action, mascot = true }: { title: string; text: string; action?: { label: string; href: string }; mascot?: boolean }) {
  const tr = useT();
  return (
    <div className="flex flex-col items-center rounded-3xl border border-dashed border-primary-200 bg-card px-6 py-16 text-center">
      {mascot && <Image src="/images/mascot.webp" alt="" width={700} height={700} className="mb-6 w-36" />}
      <h2 className="font-heading text-2xl font-bold tracking-tight">{tr(title)}</h2>
      <p className="mt-2 max-w-md text-muted-foreground">{tr(text)}</p>
      {action && <Button asChild size="xl" className="mt-6"><Link href={action.href}>{tr(action.label)}</Link></Button>}
    </div>
  );
}

export const Unavailable = ({ what }: { what: string }) => {
  const tr = useT();
  return (
  <Empty title={tr("{0} aren't loading right now", what)} text={tr("We couldn't reach JOB MATCHY. Refresh the page in a minute to try again.")} />
);
};

export function Loading() {
  const tr = useT();
  return (
    <div role="status" className="space-y-6">
      <span className="sr-only">{tr("Loading")}</span>
      <Skeleton className="h-48 rounded-[2rem]" />
      <div className="grid gap-5 sm:grid-cols-2">{[1, 2, 3, 4].map((n) => <Skeleton key={n} className="h-64 rounded-3xl" />)}</div>
    </div>
  );
}

const STATUS: Record<string, { label: string; tone: string }> = {
  applied: { label: "Applied", tone: "bg-primary-500 text-white" },
  pending: { label: "Pending", tone: "bg-muted text-foreground" },
  reviewed: { label: "Reviewed", tone: "bg-matchy-sky text-primary-900" },
  shortlisted: { label: "Shortlisted", tone: "bg-accent text-primary-900" },
  accepted: { label: "Accepted", tone: "bg-emerald-100 text-emerald-800" },
  hired: { label: "Hired", tone: "bg-emerald-700 text-white" },
  rejected: { label: "Not selected", tone: "bg-destructive/10 text-destructive" },
};
export const statusLabel = (status: string) => STATUS[status]?.label ?? status.replace(/_/g, " ").replace(/^./, (c) => c.toUpperCase());
export const Status = ({ status }: { status: string }) => {
  const tr = useT();
  return (
  <span className={cn("shrink-0 rounded-full px-3 py-1 text-sm font-semibold", STATUS[status]?.tone ?? "bg-muted")}>{tr(statusLabel(status))}</span>
);
};

export function Strength({ value, className }: { value: number; className?: string }) {
  const tr = useT();
  return (
    <div className={className}>
      <div className="flex items-baseline justify-between text-sm"><span>{tr("Profile strength")}</span><span className="font-heading text-lg font-bold tabular-nums">{value}%</span></div>
      <div role="progressbar" aria-label={tr("Profile strength")} aria-valuenow={value} aria-valuemin={0} aria-valuemax={100} className="mt-2 h-2.5 overflow-hidden rounded-full bg-current/15">
        <div className="h-full rounded-full bg-accent" style={{ width: `${value}%` }} />
      </div>
    </div>
  );
}
