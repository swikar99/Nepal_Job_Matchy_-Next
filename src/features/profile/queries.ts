import "server-only";
import { unstable_rethrow } from "next/navigation";
import { apiGetPrivate } from "@/lib/api/server";
import { isRecord } from "@/lib/api/errors";
import { getToken } from "@/lib/auth/session";
import type { EmployerSetupData, JobseekerSetupData } from "./types";

/** "expired" means log in again; null means the API can't be reached. */
type Loaded<T> = T | "expired" | null;

export const str = (value: unknown) => (typeof value === "string" ? value : typeof value === "number" ? String(value) : "");

export function strings(value: unknown): string[] {
  if (Array.isArray(value)) return value.map((v) => (isRecord(v) ? str(v.name) : str(v))).filter(Boolean);
  if (typeof value !== "string" || !value.trim()) return [];
  try {
    const parsed: unknown = JSON.parse(value);
    if (Array.isArray(parsed)) return strings(parsed);
  } catch {
    // Not JSON: fall through to comma-separated text.
  }
  return value.split(",").map((v) => v.trim()).filter(Boolean);
}

export function rows(data: unknown): Record<string, unknown>[] {
  const list = Array.isArray(data) ? data : isRecord(data) && Array.isArray(data.results) ? data.results : [];
  return list.filter(isRecord);
}

async function loadAll(paths: string[]): Promise<Loaded<unknown[]>> {
  const token = await getToken();
  if (!token) return "expired";
  try {
    const all = await Promise.all(paths.map((path) => apiGetPrivate(path, token)));
    if (all.some(({ status }) => status === 401 || status === 403)) return "expired";
    if (all.some(({ status }) => status >= 500)) return null;
    // A new account may have no profile yet (404), which is just an empty one.
    return all.map(({ status, data }) => (status < 400 ? data : null));
  } catch (error) {
    unstable_rethrow(error);
    return null;
  }
}

export async function loadJobseekerSetup(): Promise<Loaded<JobseekerSetupData>> {
  const loaded = await loadAll(["/api/profile/jobseeker/", "/api/profile/work-experience/", "/api/profile/education/", "/api/profile/language/"]);
  if (loaded === null || loaded === "expired") return loaded;
  const [rawProfile, work, education, languages] = loaded;
  const p = isRecord(rawProfile) ? rawProfile : {};
  const preference = isRecord(p.job_preference) ? p.job_preference : {};
  const titles = strings(preference.current_job_title);
  const workTypes = strings(preference.preferred_work_env);
  return {
    full_name: str(p.full_name),
    phone: str(p.phone),
    dob: str(p.dob),
    gender: str(p.gender).replace(/^./, (c) => c.toUpperCase()),
    bio: str(p.bio),
    hasPhoto: Boolean(p.profile_picture ?? p.profile_picture_url),
    province: str(p.province),
    district: str(p.district),
    municipality: str(p.municipality),
    area: str(p.area),
    skills: strings(p.skills),
    titles,
    workTypes,
    experiences: rows(work).map((r) => `${str(r.job_title)}, ${str(r.company_name)}`),
    educations: rows(education).map((r) => `${str(r.degree)}, ${str(r.institution)}`),
    languages: rows(languages).map((r) => str(r.language)),
  };
}

export async function loadEmployerSetup(): Promise<Loaded<EmployerSetupData>> {
  const loaded = await loadAll(["/api/profile/company/", "/api/profile/hr/"]);
  if (loaded === null || loaded === "expired") return loaded;
  const [c, hr] = loaded.map((data) => (isRecord(data) ? data : {}));
  return {
    full_name: str(c.full_name),
    industry_type: str(c.industry_type),
    organization_type: str(c.organization_type),
    company_size: str(c.company_size),
    founded_year: str(c.founded_year),
    website: str(c.website),
    description: str(c.description),
    vision: str(c.vision),
    hasLogo: Boolean(c.logo_url ?? c.logo),
    hr_name: str(hr.full_name),
    hr_position: str(hr.position),
    hr_phone: str(hr.phone),
    hr_address: str(hr.address),
    hr_bio: str(hr.bio),
    pan_number: str(c.pan_number),
    company_registration_number: str(c.company_registration_number),
    hasPanDocument: Boolean(c.pan_document_url ?? c.pan_document),
    hasRegistrationDocument: Boolean(c.company_registration_document_url ?? c.company_registration_document),
  };
}
