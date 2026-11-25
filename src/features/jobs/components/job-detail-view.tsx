import Link from "next/link";
import { ArrowLeftIcon, BanknoteIcon, Building2Icon, ClockIcon, MapPinIcon } from "lucide-react";
import { Container } from "@/components/layout/container";
import { Button } from "@/components/ui/button";
import { RichText } from "@/features/rich-text/rich-text";
import { cn } from "@/lib/utils";
import { formatDate, toBlocks, withoutRepeats, WORK_STYLES, WORK_TYPES } from "../format";
import type { JobDetail } from "../types";
import { CompanyLogo } from "./company-logo";
import { JobImage } from "./job-card";
import { useT } from "#i18n";

function Prose({ text }: { text: string }) {
  return (
    <div className="max-w-3xl space-y-4 text-[1.05rem] leading-relaxed">
      {toBlocks(text).map((block, i) =>
        block.kind === "list" ? (
          <ul key={i} className="list-disc space-y-1.5 pl-5 marker:text-primary-400">
            {block.items.map((item, j) => <li key={j}>{item}</li>)}
          </ul>
        ) : block.kind === "heading" ? (
          <h3 key={i} className="pt-3 font-heading text-lg font-semibold">{block.text}</h3>
        ) : (
          <p key={i}>{block.text}</p>
        ),
      )}
    </div>
  );
}

export function JobDetailView({ job, back = "/jobs", actions, framed = true }: { job: JobDetail; back?: string; actions?: React.ReactNode; framed?: boolean }) {
  const tr = useT();
  const requirements = withoutRepeats(job.requirements, job.description);
  const highlights = [
    { label: tr("Salary"), value: job.salary, icon: BanknoteIcon },
    { label: tr("Location"), value: job.location, icon: MapPinIcon },
    { label: tr("Job type"), value: WORK_TYPES[job.workType] ?? "", icon: ClockIcon },
    { label: tr("Workplace"), value: WORK_STYLES[job.workStyle] ?? "", icon: Building2Icon },
  ].filter(({ value }) => value);
  const facts: [string, string][] = [
    [tr("Experience"), job.experience],
    [tr("Openings"), job.vacancies ? String(job.vacancies) : ""],
    [tr("Industry"), job.industry],
    [tr("Posted"), job.postedAt ? formatDate(job.postedAt) : ""],
    [tr("Apply by"), job.deadline ? formatDate(job.deadline) : ""],
  ];
  const applyHref = `/jobseeker/jobs/${job.slug}`;

  return (
    <Container className={framed ? "py-8 sm:py-12" : "w-full! px-0!"}>
      <Link href={back} className="inline-flex min-h-11 items-center gap-1.5 text-sm lg:min-h-0 font-medium text-primary hover:underline">
        <ArrowLeftIcon aria-hidden className="size-4" />{" "}{tr("All jobs")}
      </Link>
      <div className="relative mt-3 aspect-[16/9] overflow-hidden rounded-3xl bg-primary-50 sm:mt-6 sm:aspect-[21/8]">
        <JobImage job={job} sizes="(min-width: 640px) 80vw, 100vw" eager />
      </div>
      <div className={cn("mt-6 grid grid-cols-1 gap-8 sm:mt-8 sm:gap-10", framed ? "lg:grid-cols-[minmax(0,1fr)_19rem] xl:grid-cols-[minmax(0,1fr)_22rem] xl:gap-14" : "xl:grid-cols-[minmax(0,1fr)_18rem] 2xl:grid-cols-[minmax(0,1fr)_20rem]")}>
        <article className="min-w-0">
          <div className="flex items-center gap-4">
            <CompanyLogo name={job.company} logo={job.companyLogo} size={56} />
            <p className="min-w-0 text-lg text-muted-foreground">{job.company}</p>
          </div>
          <h1 className={cn("mt-5 font-heading text-3xl leading-tight font-bold tracking-[-0.02em] text-balance sm:text-4xl", framed ? "xl:text-5xl" : "2xl:text-5xl")}>{job.title}</h1>
          {highlights.length > 0 && (
            <dl className="mt-7 grid grid-cols-[repeat(auto-fit,minmax(min(100%,8.75rem),1fr))] gap-3">
              {highlights.map(({ label, value, icon: Icon }) => (
                <div key={label} className="flex items-center gap-3.5 rounded-2xl bg-primary-50 p-4">
                  <Icon aria-hidden className="size-5 shrink-0 text-primary" />
                  <div className="min-w-0"><dt className="text-sm text-muted-foreground">{tr(label)}</dt><dd className="font-semibold break-words">{tr(value)}</dd></div>
                </div>
              ))}
            </dl>
          )}
          {job.skills.length > 0 && (
            <ul aria-label={tr("Skills")} className="mt-6 flex flex-wrap gap-2">
              {job.skills.map((skill) => <li key={skill} className="max-w-full rounded-full border px-3.5 py-1.5 text-sm font-medium">{skill}</li>)}
            </ul>
          )}
          {job.description && (
            <section className="mt-10 sm:mt-12">
              <h2 className="mb-5 font-heading text-2xl font-bold tracking-tight sm:text-3xl">{tr("About the job")}</h2>
              {job.descriptionHtml ? <RichText html={job.descriptionHtml} className="text-[1.05rem]" /> : <Prose text={job.description} />}
            </section>
          )}
          {requirements && (
            <section className="mt-10 sm:mt-12">
              <h2 className="mb-5 font-heading text-2xl font-bold tracking-tight sm:text-3xl">{tr("Requirements")}</h2>
              {job.requirementsHtml && requirements.split("\n").length === job.requirements.split("\n").filter((l) => l.trim()).length ? <RichText html={job.requirementsHtml} className="text-[1.05rem]" /> : <Prose text={requirements} />}
            </section>
          )}
          {job.employer.about && (
            <section className="mt-12 rounded-3xl bg-primary-50 p-6 sm:p-9">
              <h2 className="font-heading text-xl font-bold">{tr("About {0}", job.company)}</h2>
              <p className="mt-2 max-w-3xl leading-relaxed whitespace-pre-line">{job.employer.about}</p>
              {job.employer.website && (
                <a href={job.employer.website} target="_blank" rel="noopener noreferrer nofollow" className="mt-3 inline-flex min-h-11 items-center font-medium text-primary hover:underline">
                  {tr("Visit website")}
                </a>
              )}
            </section>
          )}
        </article>
        <aside className={framed ? "lg:sticky lg:top-24 lg:self-start" : "xl:sticky xl:top-24 xl:self-start"}>
          <div className="rounded-3xl border bg-card p-6 shadow-lift sm:p-7">
            {actions ?? <Button asChild size="xl" variant="accent" className="h-13 w-full"><Link href={applyHref}>{tr("Apply now")}</Link></Button>}
            <p className="mt-3 text-center text-sm text-muted-foreground">
              {job.videoRequired ? tr("This employer asks for a video resume.") : actions ? tr("Your profile is sent with your video.") : tr("You'll log in or sign up first.")}
            </p>
            <dl className="mt-6 divide-y">
              {facts.filter(([, value]) => value).map(([label, value]) => (
                <div key={label} className="flex justify-between gap-4 py-3">
                  <dt className="text-muted-foreground">{tr(label)}</dt>
                  <dd className="min-w-0 text-right font-medium">{tr(value)}</dd>
                </div>
              ))}
            </dl>
          </div>
        </aside>
      </div>
    </Container>
  );
}
