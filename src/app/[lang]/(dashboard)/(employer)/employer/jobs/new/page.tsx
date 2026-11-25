import { Suspense } from "react";
import { JobForm } from "@/features/employer/components/job-form";
import { getMinimumSalary, loadPostingPlans } from "@/features/employer/queries";
import { Empty, Loading, PageTitle, Unavailable } from "@/features/jobseeker/components/ui";
import { getIndustries } from "@/features/profile/lookups";
import { requestTime } from "@/lib/request-time";
import { getT } from "@/i18n/server";
import { pageMetadata } from "@/i18n/metadata";

export const generateMetadata = pageMetadata({ title: "Post a job" });

async function NewJob() {
  const tr = await getT();
  const [plans, industries, minimumSalary] = await Promise.all([requestTime().then(loadPostingPlans), getIndustries(), getMinimumSalary()]);
  return (
    <>
      <PageTitle tone="yellow" title={tr("Post a job")} lead={tr("Good photos and clear pay get more applications.")} />
      {!plans ? <Unavailable what={tr("Your plans")} /> : plans.length === 0 ? (
        <Empty title={tr("Choose a plan first")} text={tr("You need a plan with a job post left.")} action={{ label: "See plans", href: "/employer/packages" }} />
      ) : <JobForm plans={plans} industries={industries} minimumSalary={minimumSalary} />}
    </>
  );
}

export default function NewJobPage() {
  return <Suspense fallback={<Loading />}><NewJob /></Suspense>;
}
