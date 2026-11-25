import Link from "next/link";
import { EyeIcon, UsersIcon } from "lucide-react";
import { JobImage } from "@/features/jobs/components/job-card";
import { formatDate } from "@/features/jobs/format";
import type { PostedJob } from "../types";
import { JobStateBadge } from "./job-state";
import { useT } from "#i18n";

export function JobRow({ job, eager }: { job: PostedJob; eager?: boolean }) {
  const tr = useT();
  return (
    <li className="relative flex flex-wrap items-center gap-4 rounded-3xl border bg-card p-4 shadow-soft transition-shadow duration-300 hover:shadow-lift has-[h2_a:focus-visible]:ring-3 has-[h2_a:focus-visible]:ring-ring/50 sm:gap-6">
      <div className="relative size-20 shrink-0 overflow-hidden rounded-2xl bg-primary-50 sm:h-24 sm:w-36"><JobImage job={job} eager={eager} sizes="144px" /></div>
      <div className="min-w-0 flex-1 basis-36">
        <h2 className="font-heading text-lg leading-snug font-semibold">
          <Link href={`/employer/job/${job.slug}`} className="outline-none after:absolute after:inset-0 hover:text-primary">{job.title}</Link>
        </h2>
        <p className="truncate text-muted-foreground">{job.location}</p>
        {job.postedAt && <p className="mt-1 text-sm text-muted-foreground">{tr("Posted {0}{1}", formatDate(job.postedAt), job.state === "live" && job.expiresAt ? tr(", ends {0}", formatDate(job.expiresAt)) : "")}</p>}
      </div>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 max-sm:w-full max-sm:justify-between">
        <span className="flex items-center gap-1.5 text-muted-foreground"><EyeIcon aria-hidden className="size-4" /><span className="tabular-nums">{job.views}</span><span className="sr-only">{tr("views")}</span></span>
        <Link href={`/employer/job/${job.slug}/candidates`} className="relative z-10 flex items-center gap-1.5 rounded-full bg-primary-50 px-3.5 py-1.5 max-md:min-h-11 font-semibold text-primary outline-none hover:bg-primary-100 focus-visible:ring-3 focus-visible:ring-ring/50">
          <UsersIcon aria-hidden className="size-4" /><span className="tabular-nums">{job.applicants}</span><span className="sr-only">{tr("{0} for {1}", job.applicants === 1 ? "applicant" : "applicants", job.title)}</span>
        </Link>
        <JobStateBadge state={job.state} />
      </div>
    </li>
  );
}
