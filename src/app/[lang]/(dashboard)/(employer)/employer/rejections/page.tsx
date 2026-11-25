import { Suspense } from "react";
import { ApplicantCards } from "@/features/employer/components/applicant-list";
import { loadApplicants } from "@/features/employer/queries";
import { Empty, Loading, PageTitle, Unavailable } from "@/features/jobseeker/components/ui";
import { getT } from "@/i18n/server";
import { pageMetadata } from "@/i18n/metadata";

export const generateMetadata = pageMetadata({ title: "Rejections" });

async function Rejections() {
  const tr = await getT();
  const applicants = (await loadApplicants())?.filter((a) => a.status === "rejected");
  return (
    <>
      <PageTitle tone="navy" title={tr("Rejections")} lead={tr("People you turned down. You can reconsider them.")} />
      {!applicants ? <Unavailable what={tr("Applications")} /> : applicants.length === 0 ? (
        <Empty title={tr("Nobody rejected")} text={tr("Applications you turn down show up here.")} action={{ label: "See candidates", href: "/employer/candidates" }} />
      ) : <ApplicantCards applicants={applicants} showJob />}
    </>
  );
}

export default function RejectionsPage() {
  return <Suspense fallback={<Loading />}><Rejections /></Suspense>;
}
