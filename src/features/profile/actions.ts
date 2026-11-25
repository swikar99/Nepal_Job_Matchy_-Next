"use server";

import { privateSave } from "@/lib/api/private";
import { DEGREES, EMPLOYMENT_TYPES, GENDERS, ORGANIZATION_TYPES, TEAM_SIZES, WORK_TYPE_OPTIONS } from "./options";
import type { Education, Experience, Language, SaveResult } from "./types";
import { refresh } from "next/cache";
import { checkBirthDate, checkEducation, checkExperience, checkFile, checkPhone, checkWebsite, cleanErrors } from "./validation";

const str = (value: unknown, max = 255) => (typeof value === "string" ? value.trim().slice(0, max) : "");
const oneOf = (value: unknown, allowed: string[]) => (allowed.includes(str(value)) ? str(value) : "");
const list = (value: unknown, max: number) =>
  Array.isArray(value) ? [...new Set(value.map((v) => str(v, 100)).filter(Boolean))].slice(0, max) : [];
const id = (value: unknown) => {
  const n = Number(value);
  return Number.isSafeInteger(n) && n > 0 ? n : null;
};
const filled = <T extends Record<string, unknown>>(data: T) =>
  Object.fromEntries(Object.entries(data).filter(([, value]) => value !== "" && value !== null));
const invalid = (errors: Record<string, string | undefined>): SaveResult | null =>
  Object.keys(errors).length > 0 ? { ok: false, errors } : null;

const save = privateSave;

/* ---- Job seekers ---- */

export async function saveAbout(form: FormData): Promise<SaveResult> {
  const data = {
    full_name: str(form.get("full_name"), 150),
    phone: str(form.get("phone"), 15),
    dob: str(form.get("dob"), 10),
    gender: oneOf(form.get("gender"), GENDERS),
    bio: str(form.get("bio"), 2000),
  };
  const photo = form.get("profile_picture");
  const hasPhoto = photo instanceof File && photo.size > 0;
  const errors = cleanErrors({
    phone: data.phone ? checkPhone(data.phone) : undefined,
    dob: checkBirthDate(data.dob, new Date()),
    profile_picture: hasPhoto ? checkFile(photo, "image") : undefined,
  });
  const bad = invalid(errors);
  if (bad) return bad;

  const body = new FormData();
  for (const [key, value] of Object.entries(data)) if (value) body.set(key, value);
  if (hasPhoto) body.set("profile_picture", photo);
  return save("/api/profile/jobseeker/", body);
}

export async function saveLocation(raw: { province: string; district: string; municipality: string; area: string }): Promise<SaveResult> {
  return save("/api/profile/jobseeker/", filled({
    province: id(raw?.province), district: id(raw?.district), municipality: id(raw?.municipality), area: str(raw?.area),
  }));
}

export async function saveSkills(raw: { skills: string[]; titles: string[]; workTypes: string[] }): Promise<SaveResult> {
  const skills = list(raw?.skills, 30);
  const titles = list(raw?.titles, 10);
  const workTypes = list(raw?.workTypes, 10).filter((v) => WORK_TYPE_OPTIONS.some((o) => o.value === v));
  if (skills.length > 0) {
    const result = await save("/api/profile/jobseeker/", { skills });
    if (!result.ok) return result;
  }
  if (titles.length === 0 && workTypes.length === 0) return { ok: true };
  return save("/api/profile/job-preference/", {
    ...(titles.length > 0 && { current_job_title: JSON.stringify(titles) }),
    ...(workTypes.length > 0 && { preferred_work_env: workTypes }),
  });
}

export async function addExperience(raw: Experience): Promise<SaveResult> {
  const data: Experience = {
    job_title: str(raw?.job_title, 100), company_name: str(raw?.company_name), industry: str(raw?.industry, 100),
    employment_type: oneOf(raw?.employment_type, EMPLOYMENT_TYPES.map((t) => t.value)) || "full_time",
    location: str(raw?.location, 100), start_date: str(raw?.start_date, 10), end_date: str(raw?.end_date, 10),
    is_current: raw?.is_current === true, description: str(raw?.description, 2000),
  };
  const bad = invalid(checkExperience(data));
  if (bad) return bad;
  const { end_date, ...rest } = data;
  return save("/api/profile/work-experience/", { ...filled(rest), end_date: data.is_current ? null : end_date }, "POST");
}

export async function saveNoExperience(): Promise<SaveResult> {
  return save("/api/profile/jobseeker/", { has_work_experience: false });
}

export async function addEducation(raw: Education): Promise<SaveResult> {
  const data: Education = {
    degree: oneOf(raw?.degree, DEGREES), field_of_study: str(raw?.field_of_study), institution: str(raw?.institution),
    start_year: str(raw?.start_year, 4), graduation_year: raw?.is_current === true ? "" : str(raw?.graduation_year, 4),
    is_current: raw?.is_current === true,
  };
  return invalid(checkEducation(data)) ?? save("/api/profile/education/", { ...data, description: "" }, "POST");
}

export async function addLanguage(raw: Language): Promise<SaveResult> {
  const language = str(raw?.language, 50);
  const proficiency = Number(raw?.proficiency);
  if (!language) return { ok: false, errors: { language: "Enter a language." } };
  if (![1, 2, 3, 4, 5].includes(proficiency)) return { ok: false, errors: { proficiency: "Choose a level." } };
  return save("/api/profile/language/", { language, proficiency }, "POST");
}

/* ---- Employers ---- */

const COMPANY_FILES = { logo: "image", pan_document: "document", company_registration_document: "document" } as const;

/** Saves whichever company fields the form includes. */
export async function saveCompany(form: FormData): Promise<SaveResult> {
  const website = str(form.get("website"), 200);
  const data = {
    full_name: str(form.get("full_name"), 150),
    industry_type: str(form.get("industry_type")),
    organization_type: oneOf(form.get("organization_type"), ORGANIZATION_TYPES),
    company_size: oneOf(form.get("company_size"), TEAM_SIZES),
    founded_year: str(form.get("founded_year"), 4),
    website: website && !/^https?:\/\//i.test(website) ? `https://${website}` : website,
    description: str(form.get("description"), 5000),
    vision: str(form.get("vision"), 2000),
    pan_number: str(form.get("pan_number"), 50),
    company_registration_number: str(form.get("company_registration_number"), 100),
  };
  const errors: Record<string, string | undefined> = {
    website: checkWebsite(website),
    founded_year: !data.founded_year || /^(19|20)\d{2}$/.test(data.founded_year) ? undefined : "Enter a year like 2015.",
  };
  const body = new FormData();
  for (const [key, value] of Object.entries(data)) if (value) body.set(key, value);
  for (const [key, kind] of Object.entries(COMPANY_FILES)) {
    const file = form.get(key);
    if (!(file instanceof File) || file.size === 0) continue;
    errors[key] = checkFile(file, kind);
    body.set(key, file);
  }
  return invalid(cleanErrors(errors)) ?? ([...body.keys()].length === 0 ? { ok: true } : save("/api/profile/company/", body));
}

export async function saveContact(raw: { full_name: string; position: string; phone: string; address: string; bio: string }): Promise<SaveResult> {
  const data = {
    full_name: str(raw?.full_name, 150), position: str(raw?.position, 100), phone: str(raw?.phone, 15),
    address: str(raw?.address), bio: str(raw?.bio, 2000),
  };
  const bad = invalid(cleanErrors({ phone: data.phone ? checkPhone(data.phone) : undefined }));
  if (bad) return bad;
  const phone = /^\d{10}$/.test(data.phone) ? `+977${data.phone}` : data.phone;
  return save("/api/profile/hr/", filled({ ...data, phone }));
}

/* ---- Removing entries ---- */

const ENTRY_PATHS = { experience: "work-experience", education: "education", language: "language", video: "video-resume" } as const;

export async function removeEntry(kind: keyof typeof ENTRY_PATHS, rawId: number): Promise<SaveResult> {
  const entry = id(rawId);
  if (!entry || !Object.hasOwn(ENTRY_PATHS, kind)) return { ok: false, message: "That entry couldn't be found." };
  const result = await save(`/api/profile/${ENTRY_PATHS[kind]}/${entry}/`, {}, "DELETE");
  if (result.ok) refresh();
  return result;
}

export async function makeVideoPrimary(rawId: number): Promise<SaveResult> {
  const video = id(rawId);
  if (!video) return { ok: false, message: "That video couldn't be found." };
  const result = await save(`/api/profile/video-resume/${video}/set-primary/`, {}, "POST");
  if (result.ok) refresh();
  return result;
}
