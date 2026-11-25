import Link from "next/link";
import { ArrowUpRightIcon, MapPinIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { WORK_TYPES } from "../format";
import type { Job } from "../types";
import { LogoTile } from "./company-logo";
import { JobImage } from "./job-card";
import { useT } from "#i18n";

export type PhotoJob = Pick<Job, "slug" | "title" | "company" | "companyLogo" | "location" | "salary" | "image" | "workType">;

export const toPhotoJob = ({ slug, title, company, companyLogo, location, salary, image, workType }: Job): PhotoJob => ({
  slug, title, company, companyLogo, location, salary, image, workType,
});

/** Shade and text laid over a job photo. */
export function JobPhotoText({ job, large }: { job: PhotoJob; large?: boolean }) {
  const tr = useT();
  return (
    <>
      <div className="absolute inset-0 bg-linear-to-t from-primary-900 from-5% via-primary-900/55 via-40% to-transparent to-75%" />
      <div className={cn("absolute inset-x-0 bottom-0 text-left text-white", large ? "p-6 sm:p-8" : "p-5")}>
        {job.companyLogo ? (
          <LogoTile name={job.company} logo={job.companyLogo} className={cn("w-fit rounded-xl p-1.5 [&_img]:w-auto [&_img]:max-w-28", large ? "mb-3 h-16" : "mb-2 h-12")} />
        ) : (
          <p className="truncate text-sm text-white/80">{job.company}</p>
        )}
        <p className={cn("mt-1 font-heading leading-tight font-bold text-balance", large ? "text-2xl sm:text-4xl" : "text-xl")}>{job.title}</p>
        <p className="mt-2 flex items-center gap-1.5 text-sm text-white/85">
          <MapPinIcon aria-hidden className="size-4 shrink-0" />
          <span className="truncate">{[job.location, tr(WORK_TYPES[job.workType])].filter(Boolean).join(" · ")}</span>
        </p>
      </div>
    </>
  );
}

export function JobPhotoCard({ job, sizes, large, eager, className }: { job: PhotoJob; sizes: string; large?: boolean; eager?: boolean; className?: string }) {
  return (
    <Link
      href={`/jobs/${job.slug}`}
      className={cn("group relative isolate block overflow-hidden rounded-3xl bg-primary-900 outline-none focus-visible:ring-4 focus-visible:ring-ring/60", className)}
    >
      <div className="absolute inset-0 transition-transform duration-700 ease-out group-hover:scale-105 motion-reduce:transition-none">
        <JobImage job={job} sizes={sizes} eager={eager} />
      </div>
      <JobPhotoText job={job} large={large} />
      <span aria-hidden className="absolute top-4 right-4 flex size-10 items-center justify-center rounded-full bg-white text-primary opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
        <ArrowUpRightIcon className="size-5" />
      </span>
    </Link>
  );
}
