import type { Metadata } from "next";
import { Suspense } from "react";
import { JobDetailView } from "@/features/jobs/components/job-detail-view";
import { ApplyPanel } from "@/features/jobseeker/components/apply-panel";
import { SaveButton } from "@/features/jobseeker/components/save-button";
import { Empty, Loading, Unavailable } from "@/features/jobseeker/components/ui";
import { loadMyJob, loadVideos } from "@/features/jobseeker/queries";
import { getT } from "@/i18n/server";

type Props = PageProps<"/[lang]/jobseeker/jobs/[slug]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const job = await loadMyJob((await params).slug);
  return { title: job && job !== "missing" ? job.title : "Job" };
}

async function MyJob({ params }: Props) {
  const tr = await getT();
  const { slug } = await params;
  const [job, videos] = await Promise.all([loadMyJob(slug), loadVideos()]);
  if (job === "missing") return <Empty title={tr("This job isn't available")} text={tr("It may have closed or been removed.")} action={{ label: "See open jobs", href: "/jobseeker/jobs" }} />;
  if (!job) return <Unavailable what={tr("Job details")} />;
  return (
    <div className="rounded-[2rem] border bg-card p-4 shadow-soft sm:p-8">
      <JobDetailView
        job={job}
        back="/jobseeker/jobs"
        framed={false}
        actions={
          <div className="space-y-3">
            <ApplyPanel slug={slug} title={job.title} applied={job.applied} videos={videos?.videos ?? []} max={videos?.max ?? 3} />
            <SaveButton slug={slug} title={job.title} saved={job.saved} label />
          </div>
        }
      />
    </div>
  );
}

// The boundary belongs to the page, so moving between dashboard pages never waits.
export default function MyJobPage(props: Props) {
  return <Suspense fallback={<Loading />}><MyJob {...props} /></Suspense>;
}
