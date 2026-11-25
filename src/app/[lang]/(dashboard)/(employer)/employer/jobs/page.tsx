import Link from "next/link";
import { Suspense } from "react";
import { Button } from "@/components/ui/button";
import { JobRow } from "@/features/employer/components/job-row";
import { stateLabel } from "@/features/employer/components/job-state";
import { FilterTabs } from "@/features/employer/components/tabs";
import { loadPostedJobs } from "@/features/employer/queries";
import { Empty, Loading, PageTitle, Unavailable } from "@/features/jobseeker/components/ui";
import { requestTime } from "@/lib/request-time";
import { getT } from "@/i18n/server";
import { pageMetadata } from "@/i18n/metadata";

export const generateMetadata = pageMetadata({ title: "Jobs" });

async function Jobs({ searchParams }: PageProps<"/[lang]/employer/jobs">) {
  const tr = await getT();
  const raw = (await searchParams).status;
  const status = typeof raw === "string" ? raw : "";
  const jobs = await loadPostedJobs(await requestTime());
  const shown = jobs?.filter((j) => !status || j.state === status) ?? [];
  const states = [...new Set(jobs?.map((j) => j.state))];
  return (
    <>
      <PageTitle tone="blue" title={tr("Jobs")} lead={tr("Everything you've posted.")}><Button asChild size="xl" variant="accent"><Link href="/employer/jobs/new">{tr("Post a job")}</Link></Button></PageTitle>
      {!jobs ? <Unavailable what={tr("Your jobs")} /> : jobs.length === 0 ? (
        <Empty title={tr("No jobs yet")} text={tr("Post your first job and it will show up here.")} action={{ label: "Post a job", href: "/employer/jobs/new" }} />
      ) : (
        <>
          <FilterTabs label={tr("Job status")} base="/employer/jobs" current={status} tabs={[{ value: "", label: tr("All"), count: jobs.length }, ...states.map((s) => ({ value: s, label: stateLabel(s), count: jobs.filter((j) => j.state === s).length }))]} />
          {shown.length > 0 ? <ul className="space-y-4">{shown.map((job, i) => <JobRow key={job.id} job={job} eager={i < 6} />)}</ul> : <Empty title={tr("No jobs like that")} text={tr("Choose another status to see your jobs.")} mascot={false} />}
        </>
      )}
    </>
  );
}

export default function JobsPage(props: PageProps<"/[lang]/employer/jobs">) {
  return <Suspense fallback={<Loading />}><Jobs {...props} /></Suspense>;
}
