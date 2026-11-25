import { JOB_LOCATIONS } from "./locations";
import type { Job } from "./types";

export type JobFilters = { q: string; place: string; type: string[]; style: string[]; industry: string[]; days: number; page: number };
type RawParams = Record<string, string | string[] | undefined>;

export const PAGE_SIZE = 12;
export const DAY_OPTIONS = [1, 3, 7, 30];

export function readFilters(params: RawParams): JobFilters {
  const all = (key: string) => {
    const raw = params[key];
    return (Array.isArray(raw) ? raw : raw ? [raw] : []).map((v) => v.trim().slice(0, 100)).filter((v) => v && v !== "all").slice(0, 30);
  };
  const first = (key: string) => all(key)[0] ?? "";
  const days = Number(first("days"));
  const place = first("place");
  return {
    // `l` was the old site's location box; keep its links working.
    q: [first("q"), first("l")].filter(Boolean).join(" "),
    place: Object.hasOwn(JOB_LOCATIONS, place) && JOB_LOCATIONS[place].terms.length > 0 ? place : "",
    type: all("type").map((v) => v.replace("-", "_")),
    style: all("style"),
    industry: all("industry"),
    days: DAY_OPTIONS.includes(days) ? days : 0,
    page: Math.max(1, Number.parseInt(first("page"), 10) || 1),
  };
}

type Facet = "place" | "type" | "style" | "industry" | "days";

export const inPlace = (job: Job, place: string) => JOB_LOCATIONS[place].terms.some((term) => job.location.toLowerCase().includes(term));
export const isWithin = (job: Job, days: number, now: number) => job.postedAt !== null && now - Date.parse(job.postedAt) <= days * 86_400_000;

/** `skip` leaves one filter out, to count what each of its options would show. */
export function filterJobs<T extends Job>(jobs: T[], f: JobFilters, now: number, skip?: Facet): T[] {
  const terms = f.q.toLowerCase().split(/[\s,]+/).filter(Boolean);
  return jobs.filter(
    (job) =>
      terms.every((term) => job.searchText.includes(term)) &&
      (skip === "place" || !f.place || inPlace(job, f.place)) &&
      (skip === "type" || f.type.length === 0 || f.type.includes(job.workType)) &&
      (skip === "style" || f.style.length === 0 || f.style.includes(job.workStyle)) &&
      (skip === "industry" || f.industry.length === 0 || f.industry.includes(job.industry)) &&
      (skip === "days" || !f.days || isWithin(job, f.days, now)),
  );
}

export function filtersHref(base: string, f: JobFilters, change: Partial<JobFilters> = {}) {
  const next = { ...f, page: 1, ...change };
  const params = new URLSearchParams();
  if (next.q) params.set("q", next.q);
  if (next.place) params.set("place", next.place);
  for (const key of ["type", "style", "industry"] as const) for (const value of next[key]) params.append(key, value);
  if (next.days) params.set("days", String(next.days));
  if (next.page > 1) params.set("page", String(next.page));
  const query = params.toString();
  return query ? `${base}?${query}` : base;
}

export const unique = (values: string[]) => [...new Set(values.filter(Boolean))].sort();
