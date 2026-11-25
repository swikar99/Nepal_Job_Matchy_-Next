import { Suspense } from "react";
import { ApplicantCards } from "@/features/employer/components/applicant-list";
import { loadSaved } from "@/features/employer/queries";
import { Empty, Loading, PageTitle, Unavailable } from "@/features/jobseeker/components/ui";
import { getT } from "@/i18n/server";
import { pageMetadata } from "@/i18n/metadata";

export const generateMetadata = pageMetadata({ title: "Saved candidates" });

async function Saved() {
  const tr = await getT();
  const saved = await loadSaved();
  return (
    <>
      <PageTitle tone="yellow" title={tr("Saved candidates")} lead={tr("People you want to come back to.")} />
      {!saved ? <Unavailable what={tr("Saved candidates")} /> : saved.length === 0 ? (
        <Empty title={tr("Nobody saved yet")} text={tr("Tap the bookmark on any candidate to keep them here.")} action={{ label: "See candidates", href: "/employer/candidates" }} />
      ) : <ApplicantCards applicants={saved} showJob />}
    </>
  );
}

export default function SavedPage() {
  return <Suspense fallback={<Loading />}><Saved /></Suspense>;
}
