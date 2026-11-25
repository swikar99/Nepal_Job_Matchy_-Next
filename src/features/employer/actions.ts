"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { isRecord } from "@/lib/api/errors";
import { privateSave, type SaveResult } from "@/lib/api/private";
import { WORK_STYLES, WORK_TYPES } from "@/features/jobs/format";
import { cleanHtml, toText } from "@/features/rich-text/clean";
import { checkFile } from "@/features/profile/validation";
import { checkJob } from "./validation";
import { getMinimumSalary } from "./queries";
import type { JobFormData } from "./types";

const slugOf = (value: unknown) => (typeof value === "string" && /^[\w-]{1,200}$/.test(value) ? value : null);
const idOf = (value: unknown) => (Number.isSafeInteger(Number(value)) && Number(value) > 0 ? Number(value) : null);
const NO_JOB: SaveResult = { ok: false, message: "That job couldn't be found." };
const NO_APPLICANT: SaveResult = { ok: false, message: "That application couldn't be found." };

/* ---- Jobs ---- */

const text = (value: unknown, max: number) => (typeof value === "string" ? value.trim().slice(0, max) : "");

const rich = (value: unknown) => {
  const html = cleanHtml(text(value, 40_000));
  return toText(html) ? html : "";
};

function readForm(raw: Partial<JobFormData>): JobFormData {
  const kind = raw.salaryKind === "fixed" || raw.salaryKind === "range" ? raw.salaryKind : "negotiable";
  return {
    title: text(raw.title, 200), description: rich(raw.description), requirements: rich(raw.requirements),
    location: text(raw.location, 150), industry: text(raw.industry, 150),
    workType: Object.hasOwn(WORK_TYPES, text(raw.workType, 30)) ? text(raw.workType, 30) : "full_time",
    workStyle: Object.hasOwn(WORK_STYLES, text(raw.workStyle, 30)) ? text(raw.workStyle, 30) : "onsite",
    workDate: text(raw.workDate, 10), salaryKind: kind, min: text(raw.min, 9), max: text(raw.max, 9),
    experience: text(raw.experience, 100), vacancies: text(raw.vacancies, 4), startDate: text(raw.startDate, 10),
    skills: (Array.isArray(raw.skills) ? raw.skills : []).map((s) => text(s, 100)).filter(Boolean).slice(0, 20),
    video: raw.video === true, subscription: text(raw.subscription, 12),
  };
}

const API_FIELDS: Record<string, keyof JobFormData | "job_image"> = {
  title: "title", description: "description", requirements: "requirements", location: "location", industry: "industry", work_date: "workDate",
  min_salary: "min", max_salary: "max", experience_required: "experience", skills_required: "skills", number_of_vacancies: "vacancies",
  job_start_date: "startDate", subscription: "subscription", job_image: "job_image",
};

function toApi(f: JobFormData): Record<string, unknown> {
  const salary = f.salaryKind === "negotiable" ? { min_salary: 0, max_salary: 0, salary: "Negotiable" }
    : { min_salary: Number(f.min), max_salary: Number(f.salaryKind === "fixed" ? f.min : f.max) };
  return {
    title: f.title, description: f.description, requirements: f.requirements, location: f.location, industry: f.industry,
    work_type: f.workType, work_style: f.workStyle, ...(f.workType === "one_day" && f.workDate && { work_date: f.workDate }), ...salary,
    experience_required: f.experience, skills_required: f.skills, number_of_vacancies: Number(f.vacancies), video_required: f.video,
    ...(f.startDate && { job_start_date: f.startDate }),
  };
}

const withImage = (body: Record<string, unknown>, image: File) => {
  const form = new FormData();
  for (const [key, value] of Object.entries(body)) form.set(key, Array.isArray(value) ? JSON.stringify(value) : String(value));
  form.set("job_image", image);
  return form;
};

const named = (result: SaveResult): SaveResult =>
  result.ok || !result.errors ? result : { ...result, errors: Object.fromEntries(Object.entries(result.errors).map(([key, value]) => [API_FIELDS[key] ?? key, value])) };

/** Posts a job, or saves changes to one when `slug` is given. */
export async function saveJob(slug: string | null, raw: Partial<JobFormData>, before: Partial<JobFormData> | null, upload: FormData): Promise<SaveResult> {
  const data = readForm(raw);
  const picked = upload.get("job_image");
  const image = picked instanceof File && picked.size > 0 ? picked : null;
  const errors = checkJob(data, await getMinimumSalary(), slug === null);
  const imageError = image ? checkFile(image, "image") : slug === null ? "Add a photo for this job." : undefined;
  if (imageError) errors.job_image = imageError;
  if (Object.keys(errors).length > 0) return { ok: false, errors };

  if (slug === null) {
    const body = { ...toApi(data), is_active: true, subscription: Number(data.subscription) };
    const result = named(await privateSave("/api/employer/jobs/", withImage(body, image!), "POST"));
    if (!result.ok) return result;
    const made = isRecord(result.data) ? slugOf(result.data.slug) : null;
    redirect(made ? `/employer/job/${made}` : "/employer/jobs");
  }

  const target = slugOf(slug);
  if (!target) return NO_JOB;
  // Send only what changed, so formatting and places saved elsewhere are kept.
  const now = toApi(data);
  const then = before ? toApi(readForm(before)) : {};
  const changed = Object.fromEntries(Object.entries(now).filter(([key, value]) => JSON.stringify(value) !== JSON.stringify(then[key])));
  if (Object.keys(changed).length > 0 || image) {
    const result = named(await privateSave(`/api/employer/jobs/${target}/`, image ? withImage(changed, image) : changed, "PATCH"));
    if (!result.ok) return result;
  }
  redirect(`/employer/job/${target}`);
}

export async function closeJob(slug: string): Promise<SaveResult> {
  const target = slugOf(slug);
  if (!target) return NO_JOB;
  const result = await privateSave(`/api/employer/jobs/${target}/close/`, {}, "POST");
  if (result.ok) refresh();
  return result;
}

export async function deleteJob(slug: string): Promise<SaveResult> {
  const target = slugOf(slug);
  if (!target) return NO_JOB;
  const result = await privateSave(`/api/employer/jobs/${target}/`, {}, "DELETE");
  if (!result.ok) return result;
  redirect("/employer/jobs");
}

/* ---- Applicants ---- */

const STATUSES = ["applied", "shortlisted", "hired", "rejected"];

export async function setStatus(rawId: number, status: string): Promise<SaveResult> {
  const id = idOf(rawId);
  if (!id || !STATUSES.includes(status)) return NO_APPLICANT;
  const result = await privateSave(`/api/applications/${id}/status/`, { status }, "PATCH");
  // Shortlisting opens a conversation. Plans without chat refuse it, which is fine.
  if (result.ok && status === "shortlisted") await privateSave(`/api/chat/applications/${id}/chat/`, {}, "POST");
  if (result.ok) refresh();
  return result;
}

/** Bookmarks an application, or removes the bookmark with this id. */
export async function saveApplicant(rawId: number, rawSavedId: number | null): Promise<SaveResult> {
  const id = idOf(rawId);
  const savedId = rawSavedId === null ? null : idOf(rawSavedId);
  if (!id || (rawSavedId !== null && !savedId)) return NO_APPLICANT;
  const result = savedId === null
    ? await privateSave("/api/employer/save-applicant/", { application: id }, "POST")
    : await privateSave(`/api/employer/saved-applicants/${savedId}/remove/`, {}, "DELETE");
  if (result.ok) refresh();
  return result;
}

/** Opens the conversation for an application, making it if needed. */
export async function openChat(rawId: number): Promise<SaveResult> {
  const id = idOf(rawId);
  if (!id) return NO_APPLICANT;
  const result = await privateSave(`/api/chat/applications/${id}/chat/`, {}, "POST");
  if (!result.ok) return { ...result, message: "Chat isn't available for this candidate. It may not be part of your plan." };
  const data = isRecord(result.data) ? result.data : {};
  const room = idOf((isRecord(data.chat_room) ? data.chat_room : data).id);
  if (data.available === false || !room) return { ok: false, message: typeof data.reason === "string" ? data.reason.slice(0, 200) : "Chat isn't available for this candidate yet." };
  redirect(`/employer/chat?room=${room}`);
}
