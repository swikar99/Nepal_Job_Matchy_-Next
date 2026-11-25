import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { Rings } from "@/components/marketing/rings";
import { Button } from "@/components/ui/button";
import { ApplicantCards } from "@/features/employer/components/applicant-list";
import { JobRow } from "@/features/employer/components/job-row";
import { loadApplicants, loadCounts, loadPostedJobs } from "@/features/employer/queries";
import { Empty, Loading, StatTiles, Unavailable } from "@/features/jobseeker/components/ui";
import { requireSession } from "@/features/session/server";
import { requestTime } from "@/lib/request-time";
import { BriefcaseIcon, EyeIcon, UserCheckIcon, UsersIcon } from "lucide-react";
import { getT } from "@/i18n/server";
import { pageMetadata } from "@/i18n/metadata";

export const generateMetadata = pageMetadata({ title: "Overview" });

const PIPELINE = [
  { status: "applied", label: "New", tone: "bg-primary-100 text-primary-900" },
  { status: "reviewed", label: "Reviewed", tone: "bg-matchy-sky-200 text-primary-900" },
  { status: "shortlisted", label: "Shortlisted", tone: "bg-matchy-yellow-200 text-primary-900" },
  { status: "hired", label: "Hired", tone: "bg-accent text-primary-900" },
];

async function Overview() {
  const tr = await getT();
  const now = await requestTime();
  const [session, jobs, applicants, counts] = await Promise.all([requireSession("employer"), loadPostedJobs(now), loadApplicants(), loadCounts()]);
  const live = jobs?.filter((j) => j.state === "live");
  const fresh = applicants?.filter((a) => a.status === "applied") ?? [];
  const stats = [
    { label: tr("Live jobs"), value: live?.length, href: "/employer/jobs?status=live", icon: BriefcaseIcon },
    { label: tr("Applications"), value: counts?.applications ?? applicants?.length, href: "/employer/candidates", icon: UsersIcon },
    { label: tr("Job views"), value: counts?.views, href: "/employer/jobs", icon: EyeIcon },
    { label: tr("Hires"), value: counts?.hires ?? applicants?.filter((a) => a.status === "hired").length, href: "/employer/hires", icon: UserCheckIcon },
  ];
  return (
    <div className="space-y-6 sm:space-y-8">
      <section className="bg-stage relative isolate flex items-end justify-between gap-6 overflow-hidden rounded-[2rem] p-6 text-white shadow-lift sm:p-10">
        <Rings className="-top-24 -right-32 -z-10 w-[34rem] text-white/[0.05]" />
        <div className="min-w-0">
        <h1 className="font-heading text-3xl leading-tight font-bold tracking-[-0.025em] text-balance sm:text-4xl xl:text-5xl">{session?.name || tr("Welcome")}</h1>
        <p className="mt-3 text-lg text-primary-100">{fresh.length > 0 ? tr("{0} new {1} to look at.", fresh.length, fresh.length === 1 ? "application" : "applications") : tr("Post a job and meet the people who fit it.")}</p>
        <div className="mt-6 flex flex-col gap-3 sm:mt-7 sm:flex-row sm:flex-wrap">
          <Button asChild size="xl" variant="accent"><Link href="/employer/jobs/new">{tr("Post a job")}</Link></Button>
          <Button asChild size="xl" variant="outline" className="border-white/30 bg-white/5 text-white shadow-none hover:border-white/60 hover:bg-white/10 hover:text-white"><Link href="/employer/candidates">{tr("See candidates")}</Link></Button>
        </div>
        </div>
        <Image src="/images/mascot.webp" alt="" width={700} height={700} loading="eager" className="w-40 shrink-0 max-md:hidden xl:w-48" />
      </section>
      <StatTiles stats={stats} />
      {applicants && applicants.length > 0 && (
        <section>
          <h2 className="mb-5 font-heading text-2xl font-bold tracking-tight sm:text-3xl">{tr("Your hiring pipeline")}</h2>
          <ol className="grid grid-cols-1 overflow-hidden rounded-3xl shadow-soft sm:grid-cols-4">
            {PIPELINE.map(({ status, label, tone }) => (
              <li key={status}>
                <Link href={`/employer/candidates?status=${status}`} className={`flex h-full items-baseline gap-3 p-5 outline-none hover:brightness-105 focus-visible:ring-4 focus-visible:ring-ring/60 focus-visible:ring-inset sm:flex-col sm:gap-1 sm:p-6 ${tone}`}>
                  <span className="font-heading text-4xl font-bold tabular-nums">{applicants.filter((a) => a.status === status).length}</span>
                  <span className="font-medium">{tr(label)}</span>
                </Link>
              </li>
            ))}
          </ol>
        </section>
      )}
      {fresh.length > 0 && (
        <section>
          <h2 className="mb-5 font-heading text-2xl font-bold tracking-tight sm:text-3xl">{tr("New applications")}</h2>
          <ApplicantCards applicants={fresh.slice(0, 3)} showJob />
        </section>
      )}
      <section>
        <h2 className="mb-5 font-heading text-2xl font-bold tracking-tight sm:text-3xl">{tr("Your jobs")}</h2>
        {!jobs ? <Unavailable what={tr("Your jobs")} /> : jobs.length === 0 ? (
          <Empty title={tr("No jobs yet")} text={tr("Post your first job and applications will show up here.")} action={{ label: "Post a job", href: "/employer/jobs/new" }} />
        ) : <ul className="space-y-4">{jobs.slice(0, 4).map((job) => <JobRow key={job.id} job={job} eager />)}</ul>}
      </section>
    </div>
  );
}

export default function OverviewPage() {
  return <Suspense fallback={<Loading />}><Overview /></Suspense>;
}
