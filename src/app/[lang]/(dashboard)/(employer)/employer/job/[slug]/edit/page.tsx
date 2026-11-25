import { Suspense } from "react";
import { JobForm } from "@/features/employer/components/job-form";
import { getMinimumSalary, loadJobForm } from "@/features/employer/queries";
import { Empty, Loading, PageTitle, Unavailable } from "@/features/jobseeker/components/ui";
import { getIndustries } from "@/features/profile/lookups";
import { getT } from "@/i18n/server";
import { pageMetadata } from "@/i18n/metadata";

export const generateMetadata = pageMetadata({ title: "Edit job" });

async function EditJob({ params }: PageProps<"/[lang]/employer/job/[slug]/edit">) {
  const tr = await getT();
  const { slug } = await params;
  const [initial, industries, minimumSalary] = await Promise.all([loadJobForm(slug), getIndustries(), getMinimumSalary()]);
  if (initial === "missing") return <Empty title={tr("This job isn't available")} text={tr("It may have been deleted, or belong to another account.")} action={{ label: "Your jobs", href: "/employer/jobs" }} />;
  if (!initial) return <Unavailable what={tr("Job details")} />;
  return (
    <>
      <PageTitle tone="yellow" title={tr("Edit job")} lead={initial.title} />
      <JobForm slug={slug} initial={initial} plans={[]} industries={industries} minimumSalary={minimumSalary} />
    </>
  );
}

export default function EditJobPage(props: PageProps<"/[lang]/employer/job/[slug]/edit">) {
  return <Suspense fallback={<Loading />}><EditJob {...props} /></Suspense>;
}
