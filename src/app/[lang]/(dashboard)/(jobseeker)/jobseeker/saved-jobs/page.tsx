import { Suspense } from "react";
import { FIRST_ROW } from "@/features/jobs/components/job-card";
import { MyJobCard } from "@/features/jobseeker/components/my-job-card";
import { Empty, Loading, PageTitle, Unavailable } from "@/features/jobseeker/components/ui";
import { loadSavedJobs } from "@/features/jobseeker/queries";
import { getT } from "@/i18n/server";
import { pageMetadata } from "@/i18n/metadata";

export const generateMetadata = pageMetadata({ title: "Saved jobs" });

async function SavedJobs() {
  const tr = await getT();
  const jobs = await loadSavedJobs();
  return (
    <>
      <PageTitle tone="yellow" title={tr("Saved jobs")} lead={tr("Jobs you've kept for later.")} />
      {!jobs ? <Unavailable what={tr("Saved jobs")} /> : jobs.length === 0 ? (
        <Empty title={tr("Nothing saved yet")} text={tr("Tap the bookmark on any job to keep it here.")} action={{ label: "Find jobs", href: "/jobseeker/jobs" }} />
      ) : (
        <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">{jobs.map((job, i) => <li key={job.slug}><MyJobCard job={job} eager={i < FIRST_ROW} /></li>)}</ul>
      )}
    </>
  );
}

// The boundary belongs to the page, so moving between dashboard pages never waits.
export default function SavedJobsPage() {
  return <Suspense fallback={<Loading />}><SavedJobs /></Suspense>;
}
