import { JobCard } from "@/features/jobs/components/job-card";
import type { MyJob } from "../types";
import { SaveButton } from "./save-button";
import { useT } from "#i18n";

export function MyJobCard({ job, footer, eager }: { job: MyJob; eager?: boolean; footer?: React.ReactNode }) {
  const tr = useT();
  return (
    <JobCard
      job={job}
      footer={footer}
      eager={eager}
      href={`/jobseeker/jobs/${job.slug}`}
      action={
        <div className="flex items-center gap-2">
          {job.applied && <span className="rounded-full bg-accent px-3 py-1 text-sm font-semibold text-primary-900">{tr("Applied")}</span>}
          <SaveButton slug={job.slug} title={job.title} saved={job.saved} />
        </div>
      }
    />
  );
}
