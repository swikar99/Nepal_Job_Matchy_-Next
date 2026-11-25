import Link from "next/link";
import { Suspense } from "react";
import { Container } from "@/components/layout/container";
import { PageHero } from "@/components/marketing/sections";
import { JobCard } from "@/features/jobs/components/job-card";
import { JobGridSkeleton } from "@/features/jobs/components/job-grid-skeleton";
import { JobsBrowser } from "@/features/jobs/components/jobs-browser";
import { JobsUnavailable } from "@/features/jobs/components/jobs-message";
import { readFilters } from "@/features/jobs/filter";
import { JOB_LOCATIONS } from "@/features/jobs/locations";
import { getJobs } from "@/features/jobs/queries";
import { requestTime } from "@/lib/request-time";
import { useT } from "#i18n";
import { pageMetadata } from "@/i18n/metadata";

export const generateMetadata = pageMetadata({
  title: "Jobs in Nepal",
  description: "Browse open jobs across Nepal. Search by title, company or place, and filter by job type and industry.",
  alternates: { canonical: "/jobs" },
});

async function Results({ searchParams }: Pick<PageProps<"/[lang]/jobs">, "searchParams">) {
  const filters = readFilters(await searchParams);
  const [jobs, now] = await Promise.all([getJobs(), requestTime()]);
  if (!jobs) return <JobsUnavailable />;
  return <JobsBrowser jobs={jobs} filters={filters} base="/jobs" now={now} card={(job, eager) => <JobCard job={job} eager={eager} />} />;
}

export default function JobsPage({ searchParams }: PageProps<"/[lang]/jobs">) {
  const tr = useT();
  return (
    <>
      <PageHero title={tr("Find your next job")} lead={tr("Open roles from employers across Nepal.")}>
        <nav aria-label={tr("Jobs by place")} className="relative mt-7">
          <ul className="flex flex-wrap gap-2">
            {Object.entries(JOB_LOCATIONS).map(([slug, { name }]) => (
              <li key={slug}>
                <Link href={`/jobs/${slug}`} className="block rounded-full border border-white/20 bg-white/5 px-4 py-2.5 md:py-2 font-medium text-white transition-colors outline-none hover:bg-white hover:text-primary focus-visible:ring-3 focus-visible:ring-white/60">
                  {tr(name)}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </PageHero>
      <Container className="py-8 sm:py-14">
        <Suspense fallback={<JobGridSkeleton />}><Results searchParams={searchParams} /></Suspense>
      </Container>
    </>
  );
}
