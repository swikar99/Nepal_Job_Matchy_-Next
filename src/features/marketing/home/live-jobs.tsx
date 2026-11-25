import Link from "next/link";
import { ArrowRightIcon, ArrowUpRightIcon } from "lucide-react";
import { Container } from "@/components/layout/container";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { LogoTile } from "@/features/jobs/components/company-logo";
import { JobPhotoCard, toPhotoJob } from "@/features/jobs/components/job-photo-card";
import { JobsUnavailable } from "@/features/jobs/components/jobs-message";
import { JOB_LOCATIONS } from "@/features/jobs/locations";
import { getJobs } from "@/features/jobs/queries";
import { cn } from "@/lib/utils";
import { Heading } from "./heading";
import { useT } from "#i18n";
import { getT } from "@/i18n/server";

/** Companies with open jobs right now, shown by their logos. */
export async function HiringNow() {
  const tr = await getT();
  const logos = new Map<string, string | null>();
  for (const { company, companyLogo } of (await getJobs()) ?? []) logos.set(company, logos.get(company) ?? companyLogo);
  if (logos.size < 3) return null;
  return (
    <section aria-label={tr("Hiring now")} className="overflow-hidden py-10 [mask-image:linear-gradient(90deg,transparent,black_12%,black_88%,transparent)]">
      <div className="marquee flex w-max">
        {[0, 1, 2, 3].map((copy) => (
          <ul key={copy} aria-hidden={copy > 0} className="flex shrink-0">
            {[...logos].map(([name, logo]) => (
              <li key={name} className="py-2 pr-5"><LogoTile name={name} logo={logo} className="h-24 w-44 border shadow-soft" /></li>
            ))}
          </ul>
        ))}
      </div>
    </section>
  );
}

const MOSAIC = ["sm:col-span-2 sm:row-span-2", "", "", "", ""];

export async function LatestJobs() {
  const tr = await getT();
  const jobs = await getJobs();
  return (
    <section className="py-14 sm:py-20">
      <Container>
        <div className="flex flex-wrap items-end justify-between gap-5">
          <Heading title={tr("Fresh off the board")} lead={tr("The newest openings, straight from employers.")} />
          <Button asChild variant="outline" size="xl"><Link href="/jobs">{tr("See all jobs")}{" "}<ArrowRightIcon aria-hidden /></Link></Button>
        </div>
        <div className="mt-10">
          {jobs ? (
            <ul className="grid grid-cols-1 auto-rows-[19rem] gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {jobs.slice(0, MOSAIC.length).map((job, i) => (
                <li key={job.slug} className={cn("reveal", MOSAIC[i])}>
                  <JobPhotoCard
                    job={toPhotoJob(job)}
                    large={i === 0}
                    sizes={i === 0 ? "(min-width: 1024px) 40vw, (min-width: 640px) 80vw, 100vw" : "(min-width: 1024px) 20vw, (min-width: 640px) 40vw, 100vw"}
                    className="h-full"
                  />
                </li>
              ))}
            </ul>
          ) : (
            <JobsUnavailable />
          )}
        </div>
      </Container>
    </section>
  );
}

export function LatestJobsSkeleton() {
  const tr = useT();
  return (
    <Container className="py-20">
      <div role="status" className="grid grid-cols-1 auto-rows-[19rem] gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <span className="sr-only">{tr("Loading jobs")}</span>
        {MOSAIC.map((span, i) => <Skeleton key={i} className={cn("rounded-3xl", span)} />)}
      </div>
    </Container>
  );
}

/** Places that have open jobs, with live counts. */
export async function Places() {
  const tr = await getT();
  const jobs = await getJobs();
  if (!jobs || jobs.length === 0) return null;
  const places = Object.entries(JOB_LOCATIONS)
    .map(([slug, { name, terms }]) => ({
      slug,
      name: terms.length ? name : tr("All Nepal"),
      count: terms.length ? jobs.filter((j) => terms.some((t) => j.location.toLowerCase().includes(t))).length : jobs.length,
    }))
    .filter(({ count }) => count > 0)
    .sort((a, b) => b.count - a.count);

  return (
    <section className="py-14 sm:py-20">
      <Container>
        <Heading title={tr("Work close to home")} lead={tr("Pick a place and see who's hiring there today.")} />
        <ul className="mt-10 border-t">
          {places.map(({ slug, name, count }) => (
            <li key={slug} className="border-b">
              <Link href={`/jobs/${slug}`} className="group flex items-center gap-3 py-5 sm:gap-6 outline-none focus-visible:ring-3 focus-visible:ring-ring/50 sm:py-8">
                <span className="min-w-0 font-heading text-3xl font-bold tracking-tight text-foreground transition-[color,translate] duration-300 group-hover:translate-x-3 group-hover:text-primary motion-reduce:transition-none sm:text-5xl lg:text-6xl">{tr(name)}</span>
                <span className="ml-auto shrink-0 text-base whitespace-nowrap text-muted-foreground sm:text-lg">{tr("{0} open {1}", count, count === 1 ? "job" : "jobs")}</span>
                <span aria-hidden className="flex size-12 shrink-0 items-center justify-center rounded-full border transition-colors group-hover:border-accent group-hover:bg-accent group-hover:text-accent-foreground max-sm:hidden">
                  <ArrowUpRightIcon className="size-5" />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
