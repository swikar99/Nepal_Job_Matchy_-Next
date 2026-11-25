import { Suspense } from "react";
import { ApplicantCards, MissingApplicants } from "@/features/employer/components/applicant-list";
import { loadApplicants } from "@/features/employer/queries";
import { Empty, Loading, PageTitle, Unavailable } from "@/features/jobseeker/components/ui";
import { getT } from "@/i18n/server";
import { pageMetadata } from "@/i18n/metadata";

export const generateMetadata = pageMetadata({ title: "Hires" });

async function Hires() {
  const tr = await getT();
  const loaded = await loadApplicants();
  const applicants = loaded?.list.filter((a) => a.status === "hired");
  return (
    <>
      <PageTitle tone="yellow" title={tr("Hires")} lead={tr("People you have hired.")} />
      <MissingApplicants jobs={loaded?.missing ?? []} />
      {!applicants ? <Unavailable what={tr("Applications")} /> : applicants.length === 0 ? (
        <Empty title={tr("No hires yet")} text={tr("When you mark someone as hired, they show up here.")} action={{ label: "See candidates", href: "/employer/candidates" }} />
      ) : <ApplicantCards applicants={applicants} showJob />}
    </>
  );
}

export default function HiresPage() {
  return <Suspense fallback={<Loading />}><Hires /></Suspense>;
}
