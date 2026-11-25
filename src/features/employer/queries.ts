import "server-only";
import { cache } from "react";
import { isRecord } from "@/lib/api/errors";
import { privateGet } from "@/lib/api/private";
import { apiGet, mediaUrl } from "@/lib/api/server";
import { tidyLocation } from "@/features/jobs/format";
import { toJob, type ApiJob } from "@/features/jobs/queries";
import { readAll } from "@/features/jobseeker/queries";
import { rows, str, strings } from "@/features/profile/queries";
import { toHtml } from "@/features/rich-text/clean";
import type { Applicant, JobFormData, JobState, PostedJob, Subscription } from "./types";

type Row = Record<string, unknown>;
const asRow = (value: unknown): Row => (isRecord(value) ? value : {});
const num = (value: unknown) => (Number.isFinite(Number(value)) ? Number(value) : 0);
const yes = (value: unknown) => value === true || value === 1 || (typeof value === "string" && ["true", "1", "yes", "active"].includes(value.toLowerCase()));
const past = (value: unknown, now: number) => typeof value === "string" && Date.parse(value) < now;

/* ---- Jobs ---- */

function jobState(r: Row, now: number): JobState {
  if (r.closed_at) return "closed";
  if (r.approval_status === "rejected") return "rejected";
  if (r.is_expired === true || past(r.expiry_date, now)) return "expired";
  if (r.approval_status === "pending") return "review";
  return r.is_active === false ? "off" : "live";
}

function toPostedJob(r: Row, now: number): PostedJob {
  const job = toJob({ ...(r as ApiJob), title: str(r.title) || "Job" });
  return {
    id: num(r.id),
    slug: job.slug,
    title: job.title,
    company: job.company,
    companyLogo: job.companyLogo,
    image: job.image,
    location: job.location,
    workType: job.workType,
    workStyle: job.workStyle,
    salary: job.salary,
    state: jobState(r, now),
    applicants: num(r.application_count ?? r.applications_count),
    views: num(r.unique_view_count ?? r.view_count),
    postedAt: str(r.active_job_date) || str(r.created_at) || null,
    expiresAt: str(r.expiry_date) || null,
  };
}

export const loadPostedJobs = cache(async (now: number): Promise<PostedJob[] | null> => {
  const list = await readAll("/api/employer/jobs/", "employer");
  return list && list.filter((r) => str(r.slug)).map((r) => toPostedJob(r, now)).sort((a, b) => (b.postedAt ?? "").localeCompare(a.postedAt ?? ""));
});

export const isSlug = (slug: string) => /^[\w-]{1,200}$/.test(slug);

const readJob = cache(async (slug: string): Promise<Row | "missing" | null> => {
  if (!isSlug(slug)) return "missing";
  const result = await privateGet(`/api/employer/jobs/${slug}/`, "employer");
  if (!result) return null;
  if (result.status === 404 || result.status === 403) return "missing";
  return result.status < 400 ? asRow(result.data) : null;
});

export type PostedJobDetail = PostedJob & { description: string; requirements: string; skills: string[]; experience: string; vacancies: number; industry: string; video: boolean; rejection: string };

export async function loadPostedJob(slug: string, now: number): Promise<PostedJobDetail | "missing" | null> {
  const r = await readJob(slug);
  if (r === null || r === "missing") return r;
  return {
    ...toPostedJob({ ...r, slug }, now),
    description: str(r.description),
    requirements: str(r.requirements),
    skills: skillNames(r.skills_required),
    experience: str(r.experience_required),
    vacancies: num(r.number_of_vacancies),
    industry: str(r.industry),
    video: r.video_required === true,
    rejection: str(r.rejection_reason),
  };
}

const skillNames = (value: unknown): string[] =>
  Array.isArray(value) ? value.map((v) => (isRecord(v) ? str(v.name) : str(v))).filter(Boolean) : strings(value);

export async function loadJobForm(slug: string): Promise<JobFormData | "missing" | null> {
  const r = await readJob(slug);
  if (r === null || r === "missing") return r;
  const min = num(r.min_salary);
  const max = num(r.max_salary);
  return {
    title: str(r.title),
    description: toHtml(str(r.description)),
    requirements: toHtml(str(r.requirements)),
    location: str(r.location_name) || str(asRow(r.location_detail).name),
    industry: str(r.industry),
    workType: str(r.work_type) || "full_time",
    workStyle: str(r.work_style) || "onsite",
    workDate: str(r.work_date),
    salaryKind: min === 0 && max === 0 ? "negotiable" : min === max ? "fixed" : "range",
    min: min ? String(min) : "",
    max: max ? String(max) : "",
    experience: str(r.experience_required),
    skills: skillNames(r.skills_required),
    vacancies: String(num(r.number_of_vacancies) || 1),
    startDate: str(r.job_start_date),
    video: r.video_required === true,
    subscription: "",
  };
}

export async function getMinimumSalary() {
  try {
    const data = await apiGet<{ minimum_full_time_salary?: unknown }>("/api/settings/job-posting/");
    return num(data.minimum_full_time_salary);
  } catch {
    return 0;
  }
}

/* ---- Applicants ---- */

const STATUS = [["hire", "hired"], ["accept", "hired"], ["short", "shortlisted"], ["reject", "rejected"]] as const;
const toStatus = (value: unknown) => STATUS.find(([part]) => str(value).toLowerCase().includes(part))?.[1] ?? "applied";

function toApplicant(r: Row, job: { title?: string; slug?: string } = {}): Applicant {
  const p = { ...asRow(r.applicant), ...asRow(r.jobseekerProfile), ...asRow(r.applicant_profile) };
  const rawJob = asRow(r.job);
  const preference = asRow(p.job_preference);
  const jobs = rows(p.work_experiences);
  const detail = (key: string) => str(asRow(p[key]).name);
  const years = (from: unknown, to: unknown, now: unknown) => [str(from).slice(0, 4), now === true ? "now" : str(to).slice(0, 4)].filter(Boolean).join(" – ");
  const line = (...parts: string[]) => parts.filter(Boolean).join(", ");
  const score = r.match_score == null || r.match_score === "" ? null : Math.round(num(r.match_score));
  return {
    id: num(r.application_id ?? r.id),
    name: str(p.full_name) || str(r.applicant_name) || str(r.candidate_name) || "Candidate",
    email: str(r.applicant_email) || str(r.candidate_email) || str(p.user_email),
    phone: str(p.phone) || str(r.applicant_phone) || str(r.candidate_phone),
    photo: mediaUrl(p.profile_picture_url ?? p.profile_picture ?? r.applicant_profile_picture),
    headline: str(p.current_job_title) || strings(preference.current_job_title).join(", ") || str((jobs.find((j) => j.is_current === true) ?? jobs[0])?.job_title),
    experience: jobs.map((j) => line(str(j.job_title), str(j.company_name), years(j.start_date, j.end_date, j.is_current))).filter(Boolean),
    education: rows(p.educations).map((e) => line(str(e.degree), str(e.field_of_study), str(e.institution), years(e.start_year, e.graduation_year, e.is_current))).filter(Boolean),
    languages: rows(p.languages).map((l) => str(l.language)).filter(Boolean),
    place: tidyLocation(line(str(p.area), detail("municipality_detail"), detail("district_detail"))),
    bio: str(p.bio),
    skills: skillNames(p.skills),
    status: toStatus(r.status ?? r.application_status),
    jobTitle: str(rawJob.title) || str(r.job_title) || job.title || "",
    jobSlug: str(rawJob.slug) || str(r.job_slug) || job.slug || null,
    appliedAt: str(r.applied_at) || str(r.application_date) || str(r.created_at) || null,
    videoUrl: mediaUrl(asRow(r.profile_video_resume_detail).video_url ?? r.video_resume_url),
    coverLetter: str(r.cover_letter),
    score: score && score > 0 ? score : null,
    savedId: null,
  };
}

const newest = (a: Applicant, b: Applicant) => (b.appliedAt ?? "").localeCompare(a.appliedAt ?? "");

const readSaved = cache(async () => {
  const result = await privateGet("/api/employer/saved-applicants/?page_size=100", "employer");
  if (!result || result.status >= 400) return null;
  const data = asRow(result.data);
  return rows(data.saved_applicants ?? data.applicants ?? data.data ?? result.data);
});

const markSaved = async (list: Applicant[]) => {
  const ids = new Map(((await readSaved()) ?? []).map((r) => [num(r.application_id ?? r.application), num(r.id)]));
  return list.map((a) => ({ ...a, savedId: ids.get(a.id) ?? null })).sort(newest);
};

const readJobApplications = async (slug: string): Promise<Row[] | null> => {
  const result = await privateGet(`/api/employer/jobs/${slug}/applications/?page_size=100`, "employer");
  if (!result || result.status >= 400) return null;
  const data = asRow(result.data);
  return rows(data.applications ?? data.data ?? result.data);
};

/** `missing` names the jobs whose applications couldn't be read. */
export type Applicants = { list: Applicant[]; missing: string[] };

/**
 * Everyone who applied to any of the employer's jobs. The API has no single list
 * for employers (/api/applications/ is for job seekers only), so each job is asked.
 */
export const loadApplicants = cache(async (): Promise<Applicants | null> => {
  const all = await readAll("/api/employer/jobs/", "employer");
  if (!all) return null;
  const queue = all.filter((j) => isSlug(str(j.slug)) && j.application_count !== 0);
  const wanted = queue.length;
  const list: Applicant[] = [];
  const missing: string[] = [];
  await Promise.all(Array.from({ length: 6 }, async () => {
    for (let job = queue.shift(); job; job = queue.shift()) {
      const slug = str(job.slug);
      const title = str(job.title);
      const found = (await readJobApplications(slug)) ?? (await readJobApplications(slug));
      if (found) list.push(...found.map((r) => toApplicant(r, { title, slug })));
      else missing.push(title || slug);
    }
  }));
  return wanted > 0 && missing.length === wanted ? null : { list: await markSaved(list), missing };
});

export async function loadJobApplicants(slug: string, title: string): Promise<Applicant[] | null> {
  if (!isSlug(slug)) return null;
  const [found, matches] = await Promise.all([
    readJobApplications(slug),
    // Matching is a paid feature, so a refusal just means no scores.
    privateGet(`/api/matching/candidates/${slug}/?min_score=0`, "employer"),
  ]);
  if (!found) return null;
  const scores = new Map<string, number>();
  if (matches && matches.status < 400) {
    for (const m of rows(asRow(matches.data).matches ?? matches.data)) {
      const email = str(asRow(m.candidate).email).toLowerCase();
      if (email) scores.set(email, Math.round(num(m.match_score)));
    }
  }
  const list = found.map((r) => toApplicant(r, { title, slug }));
  return markSaved(list.map((a) => ({ ...a, score: a.score ?? scores.get(a.email.toLowerCase()) ?? null })));
}

export async function loadSaved(): Promise<Applicant[] | null> {
  const list = await readSaved();
  return list && list.map((r) => ({ ...toApplicant({ ...r, application_id: r.application_id ?? r.application }), savedId: num(r.id) || null })).filter((a) => a.id > 0).sort(newest);
}

/* ---- Plans and totals ---- */

export async function loadSubscriptions(now: number): Promise<Subscription[] | null> {
  const result = await privateGet("/api/subscriptions/?page_size=100", "employer");
  if (!result || result.status >= 400) return null;
  return rows(asRow(result.data).subscriptions ?? result.data).map((r) => toSubscription(r, now));
}

/** Plans with job posts left. Null when they can't be read. */
export async function loadPostingPlans(now: number): Promise<Subscription[] | null> {
  const result = await privateGet("/api/employer/subscriptions/available/", "employer");
  if (!result || result.status >= 400) return null;
  return rows(asRow(result.data).subscriptions ?? result.data).map((r) => toSubscription(r, now)).filter((s) => s.state === "active" && s.left > 0);
}

function toSubscription(r: Row, now: number): Subscription {
  const details = isRecord(r.package_details) ? r.package_details : asRow(r.package);
  const allowed = num(r.allowed_jobs) || num(asRow(r.pricing_info).total_max_jobs) || num(r.total_slots);
  const used = num(r.used_jobs ?? r.used_slots);
  const ended = yes(r.is_expired) || yes(r.is_closed) || r.status === "closed" || past(r.expiry_date, now);
  return {
    id: num(r.id),
    name: str(r.package_name) || str(details.name) || "Plan",
    state: ended ? "ended" : yes(r.is_active ?? true) && yes(r.is_approved ?? true) ? "active" : "waiting",
    allowed,
    used,
    left: num(r.available_slots ?? r.remaining_jobs) || Math.max(0, allowed - used),
    days: num(r.duration_days ?? asRow(r.pricing_tier_details).duration_days) || null,
    expiresAt: str(r.expiry_date) || null,
    createdAt: str(r.created_at) || null,
  };
}

export async function loadCounts() {
  const result = await privateGet("/api/dashboard/employer-counts/", "employer");
  if (!result || result.status >= 400) return null;
  const d = asRow(result.data);
  return { jobs: num(d.total_jobs_posted), views: num(d.total_unique_views), applications: num(d.total_applications), hires: num(d.successful_hires) };
}
