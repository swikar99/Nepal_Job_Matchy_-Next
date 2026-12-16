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
    <section aria-label={tr("Hiring now")} className="overflow-hidden py-[clamp(1rem,2vw,2rem)] [mask-image:linear-gradient(90deg,transparent,black_12%,black_88%,transparent)]">
      <div className="marquee flex w-max">
        {[0, 1, 2, 3].map((copy) => (
          <ul key={copy} aria-hidden={copy > 0} className="flex shrink-0">
            {[...logos].map(([name, logo]) => (
              <li key={name} className="py-2 pr-5"><LogoTile name={name} logo={logo} className="h-16 w-30 border sm:h-20 sm:w-36 2xl:h-24 2xl:w-44 shadow-soft" /></li>
            ))}
          </ul>
        ))}
      </div>
    </section>
  );
}

const MOSAIC = ["col-span-2 sm:row-span-2", "", "", "", ""];

export async function LatestJobs() {
  const tr = await getT();
  const jobs = await getJobs();
  return (
    <section className="py-[clamp(2.5rem,4.5vw,6rem)]">
      <Container>
        <div className="flex flex-wrap items-end justify-between gap-5">
          <Heading title={tr("Fresh off the board")} lead={tr("The newest openings, straight from employers.")} />
          <Button asChild variant="outline" size="xl"><Link href="/jobs">{tr("See all jobs")}{" "}<ArrowRightIcon aria-hidden /></Link></Button>
        </div>
        <div className="mt-6 sm:mt-8">
          {jobs ? (
            <ul className="grid auto-rows-[clamp(12.5rem,50vw,15rem)] grid-cols-2 gap-3 sm:auto-rows-[clamp(13.5rem,28vw,16rem)] sm:gap-4 lg:auto-rows-[clamp(13.5rem,15vw,20rem)] lg:grid-cols-4">
              {jobs.map((job, i) => (
                <li key={job.slug} className={cn("reveal", span(i, jobs.length))} style={{ "--i": i % 4 } as React.CSSProperties}>
                  <JobPhotoCard
                    job={toPhotoJob(job)}
                    large={i === 0}
                    // The hero opens on the same photo. Loading it quietly here stops Next.js mistaking that one for lazy.
                    eager={i === 0}
                    priority={i === 0 ? "low" : undefined}
                    sizes={i === 0 || i === jobs.length - 1 ? "(min-width: 640px) 80vw, 100vw" : "(min-width: 1024px) 20vw, 50vw"}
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
    <Container className="py-[clamp(2.5rem,4.5vw,6rem)]">
      <div role="status" className="grid auto-rows-[clamp(12.5rem,50vw,15rem)] grid-cols-2 gap-3 sm:auto-rows-[clamp(13.5rem,28vw,16rem)] sm:gap-4 lg:auto-rows-[clamp(13.5rem,15vw,20rem)] lg:grid-cols-4">
        <span className="sr-only">{tr("Loading jobs")}</span>
        {MOSAIC.map((span, i) => <Skeleton key={i} className={cn("rounded-3xl", span)} />)}
      </div>
    </Container>
  );
}

/** The first job is large; the last one widens to fill its row. */
function span(i: number, count: number) {
  if (i === 0) return MOSAIC[0];
  if (i < count - 1) return "";
  return cn((count - 1) % 2 === 1 && "col-span-2", ["lg:col-span-1", "lg:col-span-4", "lg:col-span-3", "lg:col-span-2"][(count + 3) % 4]);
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
    <section className="py-[clamp(2.5rem,4.5vw,6rem)]">
      <Container>
        <Heading title={tr("Work close to home")} lead={tr("Pick a place and see who's hiring there today.")} />
        <ul className="mt-6 border-t sm:mt-8">
          {places.map(({ slug, name, count }) => (
            <li key={slug} className="reveal border-b">
              <Link href={`/jobs/${slug}`} className="group flex items-center gap-3 py-4 sm:gap-6 outline-none focus-visible:ring-3 focus-visible:ring-ring/50 sm:py-5">
                <span className="min-w-0 font-heading text-xl font-bold tracking-tight text-foreground transition-[color,translate] duration-300 group-hover:translate-x-3 group-hover:text-primary motion-reduce:transition-none sm:text-2xl lg:text-3xl">{tr(name)}</span>
                <span className="ml-auto shrink-0 text-sm whitespace-nowrap text-muted-foreground sm:text-base">{tr("{0} open {1}", count, count === 1 ? "job" : "jobs")}</span>
                <span aria-hidden className="flex size-10 shrink-0 items-center justify-center rounded-full border transition-colors group-hover:border-accent group-hover:bg-accent group-hover:text-accent-foreground max-sm:hidden">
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
