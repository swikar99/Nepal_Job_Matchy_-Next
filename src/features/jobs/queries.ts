import "server-only";
import { cacheLife } from "next/cache";
import { ApiError, apiGet, mediaUrl } from "@/lib/api/server";
import { cleanHtml, isTidy } from "@/features/rich-text/clean";
import { formatSalary, publicSalary, tidyLocation } from "./format";
import type { Job, JobDetail } from "./types";

export type ApiJob = {
  slug?: string;
  title: string;
  employer_name?: string;
  company_logo?: string | null;
  job_image?: string | null;
  location_name?: string | null;
  industry?: string | null;
  work_type?: string | null;
  work_style?: string | null;
  salary?: string | null;
  min_salary?: number | null;
  max_salary?: number | null;
  skills_required?: unknown[];
  active_job_date?: string | null;
  created_at?: string | null;
  description_plain?: string;
  requirements_plain?: string;
  description?: string;
  requirements?: string;
  experience_required?: string | number | null;
  number_of_vacancies?: number | null;
  expiry_date?: string | null;
  video_required?: boolean;
  is_bookmarked?: boolean;
  is_applied?: boolean;
  employer?: {
    full_name?: string;
    description?: string;
    website?: string;
    address?: string;
    logo_url?: string;
    logo?: string;
  } | null;
};

type ApiPage = { next: string | null; results: ApiJob[] };

export function toJob(job: ApiJob): Job {
  const company = job.employer_name ?? job.employer?.full_name ?? "";
  const location = tidyLocation(job.location_name ?? "Nepal");
  // Some listings store whole sentences as skills.
  const skills = (job.skills_required ?? [])
    .filter((s): s is string => typeof s === "string" && s.length > 0 && s.length <= 30);
  return {
    slug: job.slug ?? "",
    title: job.title.trim(),
    company,
    companyLogo: mediaUrl(job.company_logo ?? job.employer?.logo_url ?? job.employer?.logo),
    image: mediaUrl(job.job_image),
    location,
    industry: job.industry ?? "",
    workType: job.work_type ?? "",
    workStyle: job.work_style ?? "",
    salary: formatSalary(job.salary, job.min_salary, job.max_salary),
    skills,
    postedAt: job.active_job_date ?? job.created_at ?? null,
    searchText: [job.title, company, location, job.industry, ...skills].join(" ").toLowerCase(),
  };
}

/** Every live job, newest first. The API leaves out expired and inactive ones. Returns null when the API can't be reached. */
export async function getJobs(): Promise<Job[] | null> {
  "use cache";
  try {
    const jobs: ApiJob[] = [];
    for (let page = 1; page <= 50; page++) {
      const data = await apiGet<ApiPage | ApiJob[]>(
        `/api/jobs/?page_size=100&ordering=-created_at&page=${page}`,
      );
      jobs.push(...(Array.isArray(data) ? data : data.results));
      if (Array.isArray(data) || !data.next) break;
    }
    cacheLife("minutes");
    return jobs
      .filter((j) => j.slug)
      .map(toJob)
      .map((job) => ({ ...job, salary: publicSalary(job.salary) }));
  } catch {
    cacheLife("seconds");
    return null;
  }
}

export function toJobDetail(job: ApiJob, slug: string): JobDetail {
  const website = job.employer?.website?.trim() ?? "";
  return {
    ...toJob({ ...job, slug }),
    description: job.description_plain ?? "",
    requirements: job.requirements_plain ?? "",
    descriptionHtml: job.description && isTidy(job.description) ? cleanHtml(job.description) : null,
    requirementsHtml: job.requirements && isTidy(job.requirements) ? cleanHtml(job.requirements) : null,
    experience: job.experience_required ? String(job.experience_required) : "",
    vacancies: job.number_of_vacancies ?? null,
    deadline: job.expiry_date ?? null,
    videoRequired: job.video_required ?? false,
    minSalary: job.min_salary ?? null,
    maxSalary: job.max_salary ?? null,
    employer: {
      about: job.employer?.description ?? "",
      website: /^https?:\/\//i.test(website) ? website : null,
      address: job.employer?.address ?? "",
    },
  };
}

/** A job, "missing" when it doesn't exist, or null when the API can't be reached. */
export async function getJob(slug: string): Promise<JobDetail | "missing" | null> {
  "use cache";
  try {
    const job = await apiGet<ApiJob>(`/api/jobs/${encodeURIComponent(slug)}/`);
    cacheLife("minutes");
    const detail = toJobDetail(job, slug);
    // Signed-in pages read jobs through their own queries and show the real salary.
    return { ...detail, salary: publicSalary(detail.salary), minSalary: null, maxSalary: null };
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      cacheLife("minutes");
      return "missing";
    }
    cacheLife("seconds");
    return null;
  }
}
