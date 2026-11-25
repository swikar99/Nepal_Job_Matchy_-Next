import Image from "next/image";
import Link from "next/link";
import { MapPinIcon } from "lucide-react";
import { toneOf } from "@/components/dashboard/avatar";
import { Rings } from "@/components/marketing/rings";
import { cn } from "@/lib/utils";
import { WORK_STYLES, WORK_TYPES } from "../format";
import type { Job } from "../types";
import { CompanyLogo } from "./company-logo";
import { useT } from "#i18n";

/** Pass `eager` when the photo can be on screen as the page opens, and `priority` to load it before or after the rest. */
export function JobImage({ job, sizes, eager, priority }: { job: Pick<Job, "image" | "company">; sizes: string; eager?: boolean; priority?: "high" | "low" }) {
  if (!job.image) {
    return (
      <div className={cn("@container relative flex size-full items-center justify-center overflow-hidden", toneOf(job.company))}>
        <Rings className="-right-[18%] -bottom-[30%] w-[85%] opacity-15" />
        <span aria-hidden className="relative flex size-14 items-center justify-center rounded-2xl bg-white font-heading text-2xl font-bold text-primary shadow-soft @max-[9rem]:size-10 @max-[9rem]:rounded-xl @max-[9rem]:text-lg">
          {job.company.trim().charAt(0).toUpperCase() || "J"}
        </span>
      </div>
    );
  }
  return <Image src={job.image} alt="" fill sizes={sizes} loading={eager ? "eager" : "lazy"} fetchPriority={priority} draggable={false} className="object-cover" />;
}

/** The most cards a first row can hold. */
export const FIRST_ROW = 4;

const tag = "rounded-full bg-primary-50 px-3 py-1 text-sm font-medium text-primary";

export function JobCard({ job, href = `/jobs/${job.slug}`, action, footer, eager }: { job: Job; eager?: boolean; href?: string; action?: React.ReactNode; footer?: React.ReactNode }) {
  const tr = useT();
  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-3xl border bg-card shadow-soft transition-[box-shadow,translate,border-color] duration-300 hover:-translate-y-1 hover:border-primary-200 hover:shadow-lift has-focus-visible:ring-3 has-focus-visible:ring-ring/50 motion-reduce:transition-none motion-reduce:hover:translate-y-0">
      <div className="relative aspect-[16/10] overflow-hidden bg-primary-50">
        <div className="absolute inset-0 transition-transform duration-700 ease-out group-hover:scale-105 motion-reduce:transition-none">
          <JobImage job={job} eager={eager} sizes="(min-width: 1536px) 20vw, (min-width: 1024px) 27vw, (min-width: 640px) 40vw, 100vw" />
        </div>
        {action && <div className="absolute top-3 right-3 z-10">{action}</div>}
      </div>
      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <div className="flex items-center gap-3">
          <CompanyLogo name={job.company} logo={job.companyLogo} size={36} />
          <p className="truncate text-[0.95rem] text-muted-foreground">{job.company}</p>
        </div>
        <h3 className="mt-3.5 font-heading text-xl leading-snug font-semibold tracking-tight text-balance transition-colors group-hover:text-primary">
          <Link href={href} className="outline-none after:absolute after:inset-0">{job.title}</Link>
        </h3>
        <p className="mt-1.5 flex items-center gap-1.5 text-[0.95rem] text-muted-foreground">
          <MapPinIcon aria-hidden className="size-4 shrink-0" />
          <span className="truncate">{job.location}</span>
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          {WORK_TYPES[job.workType] && <span className={tag}>{tr(WORK_TYPES[job.workType])}</span>}
          {WORK_STYLES[job.workStyle] && <span className={tag}>{tr(WORK_STYLES[job.workStyle])}</span>}
        </div>
        <p className="mt-auto pt-5 font-heading text-lg font-semibold text-foreground">{job.salary}</p>
        {footer}
      </div>
    </article>
  );
}

export function JobGrid({ jobs }: { jobs: Job[] }) {
  return (
    <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
      {jobs.map((job, i) => (
        <li key={job.slug}><JobCard job={job} eager={i < FIRST_ROW} /></li>
      ))}
    </ul>
  );
}
