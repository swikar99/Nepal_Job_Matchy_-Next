import { Suspense } from "react";
import { ApplicantList, MissingApplicants } from "@/features/employer/components/applicant-list";
import { loadApplicants } from "@/features/employer/queries";
import { Empty, Loading, PageTitle, Unavailable } from "@/features/jobseeker/components/ui";
import { getT } from "@/i18n/server";
import { pageMetadata } from "@/i18n/metadata";

export const generateMetadata = pageMetadata({ title: "Candidates" });

async function Candidates({ searchParams }: PageProps<"/[lang]/employer/candidates">) {
  const tr = await getT();
  const raw = (await searchParams).status;
  const status = typeof raw === "string" ? raw : "";
  const loaded = await loadApplicants();
  const applicants = loaded?.list;
  return (
    <>
      <PageTitle tone="sky" title={tr("Candidates")} lead={tr("Everyone who has applied to your jobs.")} />
      <MissingApplicants jobs={loaded?.missing ?? []} />
      {!applicants ? <Unavailable what={tr("Applications")} /> : applicants.length === 0 ? (
        <Empty title={tr("No applications yet")} text={tr("Post a job and the people who apply show up here.")} action={{ label: "Post a job", href: "/employer/jobs/new" }} />
      ) : <ApplicantList applicants={applicants} base="/employer/candidates" status={status} showJob />}
    </>
  );
}

export default function CandidatesPage(props: PageProps<"/[lang]/employer/candidates">) {
  return <Suspense fallback={<Loading />}><Candidates {...props} /></Suspense>;
}
