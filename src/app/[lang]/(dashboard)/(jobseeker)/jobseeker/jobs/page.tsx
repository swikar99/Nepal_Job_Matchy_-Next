import { Suspense } from "react";
import { JobsBrowser } from "@/features/jobs/components/jobs-browser";
import { readFilters } from "@/features/jobs/filter";
import { MyJobCard } from "@/features/jobseeker/components/my-job-card";
import { Loading, PageTitle, Unavailable } from "@/features/jobseeker/components/ui";
import { loadMyJobs } from "@/features/jobseeker/queries";
import { requestTime } from "@/lib/request-time";
import { getT } from "@/i18n/server";
import { pageMetadata } from "@/i18n/metadata";

export const generateMetadata = pageMetadata({ title: "Find jobs" });

async function MyJobs({ searchParams }: PageProps<"/[lang]/jobseeker/jobs">) {
  const tr = await getT();
  const filters = readFilters(await searchParams);
  const [jobs, now] = await Promise.all([loadMyJobs(), requestTime()]);
  return (
    <>
      <PageTitle tone="blue" title={tr("Find jobs")} lead={tr("Save the ones you like, and apply with a short video.")} />
      {jobs ? (
        <JobsBrowser jobs={jobs} filters={filters} base="/jobseeker/jobs" now={now} card={(job, eager) => <MyJobCard job={job} eager={eager} />} />
      ) : (
        <Unavailable what={tr("Jobs")} />
      )}
    </>
  );
}

// The boundary belongs to the page, so moving between dashboard pages never waits.
export default function MyJobsPage(props: PageProps<"/[lang]/jobseeker/jobs">) {
  return <Suspense fallback={<Loading />}><MyJobs {...props} /></Suspense>;
}
