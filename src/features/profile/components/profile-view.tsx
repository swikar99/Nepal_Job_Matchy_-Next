import Link from "next/link";
import { PencilIcon, type LucideIcon } from "lucide-react";
import { Rings } from "@/components/marketing/rings";
import { Card, SectionTitle, Strength } from "@/features/jobseeker/components/ui";
import { useT } from "#i18n";

/** The banner at the top of a job seeker's or company's own profile. */
export function ProfileHeader({ name, lead, picture, strength }: { name: string; lead?: string; picture: React.ReactNode; strength: number }) {
  const tr = useT();
  return (
    <section className="bg-stage relative isolate overflow-hidden rounded-[2rem] p-6 text-white shadow-lift sm:p-10">
      <Rings className="-top-24 -right-32 -z-10 w-[34rem] text-white/[0.05]" />
      <div className="flex flex-wrap items-center gap-5 sm:gap-6">
        {picture}
        <div className="min-w-0 flex-1 basis-48">
          <h1 className="font-heading text-3xl font-bold tracking-[-0.025em] break-words sm:text-4xl xl:text-5xl">{name}</h1>
          {lead && <p className="mt-1 text-lg text-primary-100">{tr(lead)}</p>}
        </div>
        <Strength value={strength} className="w-full rounded-2xl bg-white/10 p-5 sm:w-72" />
      </div>
    </section>
  );
}

export function ProfileSection({ title, icon, tone, href, add, empty, children }: { title: string; icon: LucideIcon; tone: number; href: string; add?: boolean; empty?: string; children?: React.ReactNode }) {
  const tr = useT();
  return (
    <Card>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <SectionTitle icon={icon} tone={tone}>{tr(title)}</SectionTitle>
        <Link href={href} aria-label={`${add ? tr("Add to") : tr("Edit")} ${title.toLowerCase()}`} className="flex shrink-0 items-center gap-1.5 rounded-full border px-4 py-2 text-sm font-semibold max-md:min-h-11 text-primary transition-colors outline-none hover:bg-primary-50 focus-visible:ring-3 focus-visible:ring-ring/50">
          {add ? tr("Add") : <><PencilIcon aria-hidden className="size-3.5" />{" "}{tr("Edit")}</>}
        </Link>
      </div>
      {empty ? <p className="text-muted-foreground">{tr(empty)}</p> : children}
    </Card>
  );
}

export function Facts({ facts }: { facts: [string, React.ReactNode][] }) {
  const tr = useT();
  const shown = facts.filter(([, value]) => value);
  return (
    <dl className="grid grid-cols-1 gap-x-8 gap-y-4 sm:grid-cols-2 xl:grid-cols-3">
      {shown.map(([label, value]) => <div key={label} className="min-w-0"><dt className="text-sm text-muted-foreground">{tr(label)}</dt><dd className="font-medium break-words">{typeof value === "string" ? tr(value) : value}</dd></div>)}
    </dl>
  );
}
