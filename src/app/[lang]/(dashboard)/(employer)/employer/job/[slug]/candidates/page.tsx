import Link from "next/link";
import { Suspense } from "react";
import { Button } from "@/components/ui/button";
import { ApplicantList } from "@/features/employer/components/applicant-list";
import { loadJobApplicants, loadPostedJob } from "@/features/employer/queries";
import { Empty, Loading, PageTitle, Unavailable } from "@/features/jobseeker/components/ui";
import { requestTime } from "@/lib/request-time";
import { getT } from "@/i18n/server";
import { pageMetadata } from "@/i18n/metadata";

export const generateMetadata = pageMetadata({ title: "Applicants" });

async function JobCandidates({ params, searchParams }: PageProps<"/[lang]/employer/job/[slug]/candidates">) {
  const tr = await getT();
  const { slug } = await params;
  const raw = (await searchParams).status;
  const status = typeof raw === "string" ? raw : "";
  const job = await loadPostedJob(slug, await requestTime());
  if (job === "missing") return <Empty title={tr("This job isn't available")} text={tr("It may have been deleted, or belong to another account.")} action={{ label: "Your jobs", href: "/employer/jobs" }} />;
  if (!job) return <Unavailable what={tr("Job details")} />;
  const applicants = await loadJobApplicants(slug, job.title);
  return (
    <>
      <PageTitle tone="blue" title={tr("Applicants")} lead={job.title}><Button asChild size="xl" variant="outline"><Link href={`/employer/job/${slug}`}>{tr("View job")}</Link></Button></PageTitle>
      {!applicants ? <Unavailable what={tr("Applications")} /> : applicants.length === 0 ? (
        <Empty title={tr("No applications yet")} text={tr("People who apply for this job show up here.")} action={{ label: "Your jobs", href: "/employer/jobs" }} />
      ) : <ApplicantList applicants={applicants} base={`/employer/job/${slug}/candidates`} status={status} />}
    </>
  );
}

export default function JobCandidatesPage(props: PageProps<"/[lang]/employer/job/[slug]/candidates">) {
  return <Suspense fallback={<Loading />}><JobCandidates {...props} /></Suspense>;
}
