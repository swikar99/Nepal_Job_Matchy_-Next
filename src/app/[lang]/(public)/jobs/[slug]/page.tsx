import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Container } from "@/components/layout/container";
import { PageHero } from "@/components/marketing/sections";
import { JobGrid } from "@/features/jobs/components/job-card";
import { JobDetailView } from "@/features/jobs/components/job-detail-view";
import { JobGridSkeleton } from "@/features/jobs/components/job-grid-skeleton";
import { JobsMessage, JobsUnavailable } from "@/features/jobs/components/jobs-message";
import { JOB_LOCATIONS, type JobLocation } from "@/features/jobs/locations";
import { getJob, getJobs } from "@/features/jobs/queries";
import type { JobDetail } from "@/features/jobs/types";
import { getT } from "@/i18n/server";
import { publicPageMetadata } from "@/lib/seo";

type Props = PageProps<"/[lang]/jobs/[slug]">;

const findLocation = (slug: string) => (Object.hasOwn(JOB_LOCATIONS, slug) ? JOB_LOCATIONS[slug] : null);

export function generateStaticParams() {
  return Object.keys(JOB_LOCATIONS).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const tr = await getT();
  const path = `/jobs/${encodeURIComponent(slug)}`;
  const location = findLocation(slug);
  if (location) {
    const title = tr("Jobs in {0}", tr(location.name));
    const description = tr(location.lead);
    return { title, description, ...publicPageMetadata(path, tr.lang, title, description) };
  }

  const job = await getJob(slug);
  if (job === "missing") return { title: tr("Job not found"), robots: { index: false } };
  if (!job) return { title: tr("Jobs aren't loading right now") };

  const title = job.company ? tr("{0} at {1}", job.title, job.company) : job.title;
  const description = tr("{0} in {1}. {2}", job.title, job.location, job.description.replace(/\s+/g, " ").trim().slice(0, 120)).trim();
  return { title, description, ...publicPageMetadata(path, tr.lang, title, description, job.image) };
}

async function LocationResults({ location }: { location: JobLocation }) {
  const tr = await getT();
  const jobs = await getJobs();
  if (!jobs) return <JobsUnavailable />;
  const { terms, name } = location;
  const matches = terms.length ? jobs.filter((j) => terms.some((t) => j.location.toLowerCase().includes(t))) : jobs;
  return matches.length > 0 ? (
    <JobGrid jobs={matches} />
  ) : (
    <JobsMessage title={tr("No open jobs in {0} right now", name)} text={tr("New roles are added often. Meanwhile, see what's open elsewhere.")} action={{ label: "See all jobs", href: "/jobs" }} />
  );
}

function jobPosting(job: JobDetail) {
  return {
    "@context": "https://schema.org",
    "@type": "JobPosting",
    title: job.title,
    description: job.description,
    datePosted: job.postedAt,
    validThrough: job.deadline ?? undefined,
    hiringOrganization: { "@type": "Organization", name: job.company },
    jobLocation: { "@type": "Place", address: { "@type": "PostalAddress", addressLocality: job.location, addressCountry: "NP" } },
  };
}

async function Content({ params }: Props) {
  const tr = await getT();
  const { slug } = await params;
  const location = findLocation(slug);
  if (location) {
    return (
      <>
        <PageHero title={tr("Jobs in {0}", location.name)} lead={tr(location.lead)} actions={[{ label: tr("All jobs"), href: "/jobs" }]} />
        <Container className="py-10 sm:py-14">
          <Suspense fallback={<JobGridSkeleton />}><LocationResults location={location} /></Suspense>
        </Container>
      </>
    );
  }

  const job = await getJob(slug);
  if (job === "missing") notFound();
  if (!job) return <Container className="py-14"><JobsUnavailable /></Container>;
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jobPosting(job)).replace(/</g, "\\u003c") }}
      />
      <JobDetailView job={job} />
    </>
  );
}

export default function JobPage(props: Props) {
  return (
    <Suspense fallback={<Container className="py-14"><JobGridSkeleton count={3} /></Container>}>
      <Content {...props} />
    </Suspense>
  );
}
