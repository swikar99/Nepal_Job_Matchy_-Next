import Link from "next/link";
import { XIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DAY_OPTIONS, filterJobs, filtersHref, inPlace, isWithin, PAGE_SIZE, unique, type JobFilters } from "../filter";
import { WORK_STYLES, WORK_TYPES } from "../format";
import { JOB_LOCATIONS } from "../locations";
import type { Job } from "../types";
import { FilterPanel, FilterSidebar, type FilterGroup } from "./filter-sidebar";
import { FIRST_ROW } from "./job-card";
import { JobsMessage } from "./jobs-message";
import { useT } from "#i18n";

const dayLabel = (days: number) => (days === 1 ? "Last 24 hours" : `Last ${days} days`);

/** Filter sidebar, results and paging, shared by the public and job seeker pages. */
export function JobsBrowser<T extends Job>({ jobs, filters, base, now, card }: {
  jobs: T[];
  filters: JobFilters;
  base: string;
  now: number;
  card: (job: T, eager: boolean) => React.ReactNode;
}) {
  const tr = useT();
  const matches = filterJobs(jobs, filters, now);
  const pages = Math.max(1, Math.ceil(matches.length / PAGE_SIZE));
  const page = Math.min(filters.page, pages);

  const facet = (name: "type" | "style" | "industry", read: (job: T) => string, label: (value: string) => string) => {
    const pool = filterJobs(jobs, filters, now, name);
    return unique([...jobs.map(read), ...filters[name]]).map((value) => ({ value, label: label(value), count: pool.filter((job) => read(job) === value).length }));
  };
  const byPlace = filterJobs(jobs, filters, now, "place");
  const byDays = filterJobs(jobs, filters, now, "days");
  const groups: FilterGroup[] = [
    {
      name: "place", title: tr("Place"), multiple: false,
      choices: Object.entries(JOB_LOCATIONS)
        .filter(([, { terms }]) => terms.length > 0)
        .map(([value, { name }]) => ({ value, label: name, count: byPlace.filter((job) => inPlace(job, value)).length })),
    },
    { name: "type", title: tr("Job type"), multiple: true, choices: facet("type", (j) => j.workType, (v) => WORK_TYPES[v] ?? v) },
    { name: "style", title: tr("Workplace"), multiple: true, choices: facet("style", (j) => j.workStyle, (v) => WORK_STYLES[v] ?? v) },
    { name: "industry", title: tr("Industry"), multiple: true, choices: facet("industry", (j) => j.industry, (v) => v) },
    {
      name: "days", title: tr("Date posted"), multiple: false,
      choices: DAY_OPTIONS.map((days) => ({ value: String(days), label: dayLabel(days), count: byDays.filter((job) => isWithin(job, days, now)).length })),
    },
  ];

  const without = (name: "type" | "style" | "industry", value: string) => ({ [name]: filters[name].filter((v) => v !== value) });
  const chips = [
    ...(filters.q ? [{ label: `“${filters.q}”`, change: { q: "" } }] : []),
    ...(filters.place ? [{ label: JOB_LOCATIONS[filters.place].name, change: { place: "" } }] : []),
    ...filters.type.map((v) => ({ label: WORK_TYPES[v] ?? v, change: without("type", v) })),
    ...filters.style.map((v) => ({ label: WORK_STYLES[v] ?? v, change: without("style", v) })),
    ...filters.industry.map((v) => ({ label: v, change: without("industry", v) })),
    ...(filters.days ? [{ label: dayLabel(filters.days), change: { days: 0 } }] : []),
  ];
  const shared = { base, filters, groups, active: chips.length, total: matches.length };

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_17rem] xl:grid-cols-[minmax(0,1fr)_19rem]">
      <div className="min-w-0 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p role="status" className="text-lg text-muted-foreground"><span className="font-heading text-3xl font-bold text-foreground tabular-nums">{matches.length}</span>{" "}{tr("{0} found", matches.length === 1 ? "job" : "jobs")}</p>
          <FilterPanel {...shared} />
        </div>
        {chips.length > 0 && (
          <ul aria-label={tr("Active filters")} className="flex flex-wrap gap-2">
            {chips.map(({ label, change }) => (
              <li key={label}>
                <Link href={filtersHref(base, filters, change)} scroll={false} aria-label={tr("Remove filter {0}", label)}
                  className="flex max-w-full items-center gap-1.5 rounded-full bg-primary-100 py-1.5 max-md:min-h-11 pr-2.5 pl-3.5 text-sm font-semibold text-primary transition-colors outline-none hover:bg-primary-200 focus-visible:ring-3 focus-visible:ring-ring/50">
                  {tr(label)} <XIcon aria-hidden className="size-3.5 shrink-0" />
                </Link>
              </li>
            ))}
          </ul>
        )}
        {matches.length > 0 ? (
          <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,19rem),1fr))] gap-5">
            {matches.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE).map((job, i) => <li key={job.slug}>{card(job, i < FIRST_ROW)}</li>)}
          </ul>
        ) : (
          <JobsMessage title={tr("No jobs match those filters")} text={tr("Remove a filter or two, or clear them all.")} action={{ label: "Clear all filters", href: base }} />
        )}
        {pages > 1 && (
          <nav aria-label={tr("Pages")} className="flex items-center justify-center gap-2 pt-4 sm:gap-4">
            {page > 1 && <Button asChild variant="outline" size="xl"><Link href={filtersHref(base, filters, { page: page - 1 })}>{tr("Previous")}</Link></Button>}
            <span className="text-sm text-muted-foreground">{tr("Page {0} of {1}", page, pages)}</span>
            {page < pages && <Button asChild variant="outline" size="xl"><Link href={filtersHref(base, filters, { page: page + 1 })}>{tr("Next")}</Link></Button>}
          </nav>
        )}
      </div>
      <FilterSidebar {...shared} />
    </div>
  );
}
