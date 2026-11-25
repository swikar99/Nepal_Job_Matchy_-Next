import Link from "next/link";
import { Suspense } from "react";
import { Button } from "@/components/ui/button";
import { JobActions } from "@/features/employer/components/job-actions";
import { JobStateBadge } from "@/features/employer/components/job-state";
import { loadPostedJob } from "@/features/employer/queries";
import { JobImage } from "@/features/jobs/components/job-card";
import { formatDate, WORK_STYLES, WORK_TYPES } from "@/features/jobs/format";
import { Card, Empty, Loading, Unavailable } from "@/features/jobseeker/components/ui";
import { RichText } from "@/features/rich-text/rich-text";
import { requestTime } from "@/lib/request-time";
import { getT } from "@/i18n/server";
import { pageMetadata } from "@/i18n/metadata";

export const generateMetadata = pageMetadata({ title: "Job" });

async function JobDetails({ params }: PageProps<"/[lang]/employer/job/[slug]">) {
  const tr = await getT();
  const { slug } = await params;
  const job = await loadPostedJob(slug, await requestTime());
  if (job === "missing") return <Empty title={tr("This job isn't available")} text={tr("It may have been deleted, or belong to another account.")} action={{ label: "Your jobs", href: "/employer/jobs" }} />;
  if (!job) return <Unavailable what={tr("Job details")} />;
  const facts = [
    [tr("Pay"), job.salary], [tr("Location"), job.location], [tr("Job type"), WORK_TYPES[job.workType] ?? ""], [tr("Workplace"), WORK_STYLES[job.workStyle] ?? ""], [tr("Industry"), job.industry],
    [tr("Openings"), job.vacancies ? String(job.vacancies) : ""], [tr("Experience"), job.experience], [tr("Posted"), job.postedAt ? formatDate(job.postedAt) : ""], [tr("Ends"), job.expiresAt ? formatDate(job.expiresAt) : ""],
  ].filter(([, value]) => value);
  const open = job.state === "live" || job.state === "review";
  return (
    <div className="space-y-6">
      <div className="relative aspect-[16/9] overflow-hidden rounded-[2rem] bg-primary-50 shadow-soft sm:aspect-[21/7]"><JobImage job={job} eager sizes="(min-width: 1024px) 65vw, 100vw" /></div>
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="min-w-0 font-heading text-3xl leading-tight font-bold tracking-[-0.025em] text-balance sm:text-4xl xl:text-5xl">{job.title}</h1>
        <JobStateBadge state={job.state} />
      </div>
      {job.state === "review" && <p className="rounded-2xl bg-matchy-yellow-100 px-5 py-4">{tr("Our team is checking this job. It goes live once it's approved.")}</p>}
      {job.rejection && <p className="rounded-2xl bg-destructive/10 px-5 py-4 text-destructive">{job.rejection}</p>}
      <div className="grid grid-cols-1 gap-3 sm:flex sm:flex-wrap">
        <Button asChild size="xl"><Link href={`/employer/job/${job.slug}/candidates`}>{tr("{0} {1}", job.applicants, job.applicants === 1 ? "applicant" : "applicants")}</Link></Button>
        <Button asChild size="xl" variant="outline"><Link href={`/employer/job/${job.slug}/edit`}>{tr("Edit")}</Link></Button>
        <JobActions slug={job.slug} title={job.title} canClose={open} />
      </div>
      <Card>
        <dl className="grid grid-cols-1 gap-x-8 gap-y-5 sm:grid-cols-2 xl:grid-cols-3">{facts.map(([label, value]) => <div key={label}><dt className="text-sm text-muted-foreground">{tr(label)}</dt><dd className="font-semibold break-words">{tr(value)}</dd></div>)}<div><dt className="text-sm text-muted-foreground">{tr("Views")}</dt><dd className="font-semibold tabular-nums">{job.views}</dd></div></dl>
      </Card>
      <Card className="space-y-8">
        <div><h2 className="mb-3 font-heading text-2xl font-bold tracking-tight">{tr("Description")}</h2><RichText html={job.description} /></div>
        {job.requirements && <div><h2 className="mb-3 font-heading text-2xl font-bold tracking-tight">{tr("Requirements")}</h2><RichText html={job.requirements} /></div>}
        {job.skills.length > 0 && <ul aria-label={tr("Skills")} className="flex flex-wrap gap-2">{job.skills.map((s) => <li key={s} className="rounded-full bg-primary-50 px-3.5 py-1.5 font-medium text-primary">{s}</li>)}</ul>}
      </Card>
    </div>
  );
}

export default function JobDetailsPage(props: PageProps<"/[lang]/employer/job/[slug]">) {
  return <Suspense fallback={<Loading />}><JobDetails {...props} /></Suspense>;
}
