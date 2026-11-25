import "server-only";
import { cache } from "react";
import { isRecord } from "@/lib/api/errors";
import { privateGet } from "@/lib/api/private";
import { mediaUrl } from "@/lib/api/server";
import type { Role } from "@/lib/auth/tokens";
import { toJob, toJobDetail, type ApiJob } from "@/features/jobs/queries";
import { tidyLocation } from "@/features/jobs/format";
import { EMPLOYMENT_TYPES, PROFICIENCY, WORK_TYPE_OPTIONS } from "@/features/profile/options";
import { rows, str, strings } from "@/features/profile/queries";
import type { Application, Entry, Match, Me, MyJob, MyJobDetail, Notice, Preference, Profile, Referral, Video } from "./types";

type Row = Record<string, unknown>;
const asRow = (value: unknown): Row => (isRecord(value) ? value : {});
const num = (value: unknown) => (Number.isFinite(Number(value)) ? Number(value) : 0);

/** Every page of a list endpoint, or null when it can't be read. */
export async function readAll(path: string, role: Role = "jobseeker"): Promise<Row[] | null> {
  const all: Row[] = [];
  const separator = path.includes("?") ? "&" : "?";
  for (let page = 1; page <= 20; page++) {
    const result = await privateGet(`${path}${separator}page_size=100&page=${page}`, role);
    if (!result) return null;
    if (result.status >= 400) return page === 1 ? null : all;
    all.push(...rows(result.data));
    if (!isRecord(result.data) || !result.data.next) break;
  }
  return all;
}

const toMyJob = (raw: Row): MyJob => {
  const job = raw as ApiJob;
  return { ...toJob({ ...job, title: str(raw.title) || "Job" }), saved: job.is_bookmarked === true, applied: job.is_applied === true };
};

/* ---- Profile ---- */

const readProfile = cache(async () => {
  const result = await privateGet("/api/profile/jobseeker/");
  // A new account may not have a profile yet, which is just an empty one.
  return result && (result.status < 400 || result.status === 404) ? asRow(result.status < 400 ? result.data : {}) : null;
});

const toMe = (p: Row): Me => ({
  name: str(p.full_name),
  email: str(p.user_email) || str(asRow(p.user).email),
  photo: mediaUrl(p.profile_picture ?? p.profile_picture_url),
});

export async function loadMe(): Promise<Me | null> {
  const profile = await readProfile();
  return profile && toMe(profile);
}

const years = (from: string, to: string, current: boolean) => [from.slice(0, 4), current ? "now" : to.slice(0, 4)].filter(Boolean).join(" – ");

export async function loadProfile(): Promise<Profile | null> {
  const [p, work, study, spoken] = await Promise.all([
    readProfile(), readAll("/api/profile/work-experience/"), readAll("/api/profile/education/"), readAll("/api/profile/language/"),
  ]);
  if (!p) return null;
  const preference = asRow(p.job_preference);
  const experience: Entry[] = (work ?? []).map((r) => ({
    id: num(r.id), title: str(r.job_title), detail: [str(r.company_name), str(r.location)].filter(Boolean).join(", "),
    note: [EMPLOYMENT_TYPES.find((t) => t.value === r.employment_type)?.label, years(str(r.start_date), str(r.end_date), r.is_current === true)].filter(Boolean).join(" · "),
  }));
  const education: Entry[] = (study ?? []).map((r) => ({
    id: num(r.id), title: str(r.degree), detail: [str(r.field_of_study), str(r.institution)].filter(Boolean).join(", "),
    note: years(str(r.start_year), str(r.graduation_year), r.is_current === true),
  }));
  const languages: Entry[] = (spoken ?? []).map((r) => ({ id: num(r.id), title: str(r.language), detail: PROFICIENCY[num(r.proficiency) - 1] ?? "", note: "" }));
  const skills = strings(p.skills);
  const points: [unknown, number][] = [
    [str(p.full_name), 20], [str(p.bio), 20], [skills.length, 20], [experience.length, 15], [education.length, 15], [str(p.dob) && str(p.gender), 10],
  ];
  return {
    ...toMe(p),
    phone: str(p.phone),
    bio: str(p.bio),
    dob: str(p.dob),
    gender: str(p.gender),
    place: [str(p.area), ...["municipality_detail", "district_detail", "province_detail"].map((key) => str(asRow(p[key]).name))].filter(Boolean).join(", "),
    skills,
    titles: strings(preference.current_job_title),
    workTypes: strings(preference.preferred_work_env).map((v) => WORK_TYPE_OPTIONS.find((o) => o.value === v)?.label ?? v),
    experience,
    education,
    languages,
    strength: points.reduce((sum, [done, value]) => sum + (done ? value : 0), 0),
  };
}

export async function loadVideos(): Promise<{ videos: Video[]; max: number } | null> {
  const result = await privateGet("/api/profile/video-resume/");
  if (!result || result.status >= 400) return null;
  const data = asRow(result.data);
  return {
    max: num(data.max_slots) || 3,
    videos: rows(data.video_resumes ?? result.data).map((r) => ({
      id: num(r.id), title: str(r.title) || "Video", url: mediaUrl(r.video_url),
      seconds: r.duration_seconds == null ? null : num(r.duration_seconds), primary: r.is_primary === true,
    })),
  };
}

/* ---- Jobs ---- */

export async function loadMyJobs(): Promise<MyJob[] | null> {
  const list = await readAll("/api/jobs/?ordering=-created_at");
  return list && list.filter((r) => str(r.slug)).map(toMyJob);
}

export const loadMyJob = cache(async (slug: string): Promise<MyJobDetail | "missing" | null> => {
  const result = await privateGet(`/api/jobs/${encodeURIComponent(slug)}/`);
  if (!result) return null;
  if (result.status === 404) return "missing";
  if (result.status >= 400) return null;
  const job = result.data as ApiJob;
  return { ...toJobDetail(job, slug), saved: job.is_bookmarked === true, applied: job.is_applied === true };
});

export async function loadSavedJobs(): Promise<MyJob[] | null> {
  const list = await readAll("/api/bookmarks/");
  return list && list.map((r) => ({ ...toMyJob(isRecord(r.job) ? r.job : r), saved: true })).filter((j) => j.slug);
}

export async function loadMatches(): Promise<{ matches: Match[]; incomplete: boolean } | null> {
  const result = await privateGet("/api/matching/jobs/?min_score=0");
  if (!result) return null;
  // The API answers 400 until the profile has enough to match on.
  if (result.status === 400) return { matches: [], incomplete: true };
  if (result.status >= 400) return null;
  const data = asRow(result.data);
  return {
    incomplete: false,
    matches: rows(data.matches ?? result.data)
      .map((r) => ({
        job: toMyJob(isRecord(r.job) ? r.job : { ...r, slug: r.job_slug, title: r.job_title }),
        score: Math.round(num(r.overall_score ?? r.match_score)),
        parts: Object.entries(asRow(r.score_breakdown ?? r.component_scores)).slice(0, 4).map(([label, value]) => ({ label: label.replace(/_/g, " "), value: Math.round(num(value)) })),
      }))
      .filter((m) => m.job.slug)
      .sort((a, b) => b.score - a.score),
  };
}

export const loadApplications = cache(async (): Promise<Application[] | null> => {
  const list = await readAll("/api/applications/");
  return list && list.map((r) => {
    const job = asRow(r.job);
    return {
      id: num(r.id),
      slug: str(job.slug) || null,
      title: str(job.title) || str(r.job_title) || "Job",
      company: str(job.employer_name) || str(r.company_name),
      location: tidyLocation(str(job.location_name) || str(r.job_location)),
      image: mediaUrl(job.job_image ?? job.image ?? r.job_image),
      status: (str(r.status) || "applied").toLowerCase(),
      appliedAt: str(r.created_at) || str(r.applied_at) || str(r.application_date) || null,
    };
  });
});

/* ---- Notifications, settings, referrals ---- */

export async function loadNotifications(role: Role = "jobseeker"): Promise<Notice[] | null> {
  const list = await readAll("/api/notifications/", role);
  const employer = role === "employer";
  const seen = new Map<string, number>();
  const keyFor = (base: string) => {
    const times = seen.get(base) ?? 0;
    seen.set(base, times + 1);
    return times ? `${base}#${times}` : base;
  };
  return list && list.map((r) => {
    const data = asRow(r.data);
    const type = str(r.type ?? r.notification_type);
    const slug = str(r.job_slug) || str(data.job_slug) || str(asRow(r.job).slug);
    return {
      id: str(r.id),
      key: keyFor(str(r.id) || [r.created_at, type, r.title, r.job].map(str).join("|")),
      title: str(r.title) || "Notification",
      message: str(r.message),
      read: (r.read ?? r.is_read) === true,
      at: str(r.created_at) || null,
      href: type.includes("message") || type.includes("chat") ? `/${role}/chat`
        : type.includes("application") ? (employer ? (slug ? `/employer/job/${encodeURIComponent(slug)}/candidates` : "/employer/candidates") : "/jobseeker/applications")
        : slug ? `/${employer ? "employer/job" : "jobseeker/jobs"}/${encodeURIComponent(slug)}` : null,
    };
  });
}

async function count(path: string, role: Role, ...keys: string[]) {
  const result = await privateGet(path, role);
  const data = asRow(result && result.status < 400 ? result.data : {});
  return keys.map((key) => num(data[key])).find((n) => n > 0) ?? 0;
}
export const countNotifications = (role: Role = "jobseeker") => count("/api/notifications/unread-count/", role, "count", "unread_count");
export const countMessages = (role: Role = "jobseeker") => count("/api/chat/unread-count/", role, "total_unread");

export async function loadPreferences(role: Role = "jobseeker"): Promise<Preference[] | null> {
  const result = await privateGet("/api/notifications/preferences/", role);
  if (!result || result.status >= 400) return null;
  return Object.entries(asRow(result.data))
    .filter((entry): entry is [string, boolean] => typeof entry[1] === "boolean")
    .map(([key, on]) => ({ key, on, label: key.replace(/^inapp_/, "in-app: ").replace(/^email_(?!notif)/, "email: ").replace(/_/g, " ").replace(/^./, (c) => c.toUpperCase()) }));
}

export async function loadReferral(role: Role = "jobseeker"): Promise<Referral | null> {
  const result = await privateGet("/api/referral/my-code/", role);
  if (!result || result.status >= 400) return null;
  const data = asRow(result.data);
  const link = str(data.referral_link);
  return {
    code: str(data.code),
    link: /^https?:\/\//.test(link) ? link : "",
    total: num(data.total_referrals),
    people: rows(data.recent_referrals).map((r) => ({ name: str(r.referred_user_name) || "New member", at: str(r.created_at) || null })),
  };
}
