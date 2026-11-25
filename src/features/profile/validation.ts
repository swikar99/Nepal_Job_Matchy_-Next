import { DOCUMENT_TYPES, IMAGE_TYPES, MAX_FILE_BYTES } from "./options";
import type { Education, Errors, Experience } from "./types";

const isDate = (value: string) => /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value));
const isYear = (value: string) => /^(19|20)\d{2}$/.test(value);
const clean = (errors: Errors) => Object.fromEntries(Object.entries(errors).filter(([, message]) => message));

export const checkPhone = (value: string) => (/^(\+977)?\d{10}$/.test(value) ? undefined : "Enter a 10-digit phone number.");

export const checkFile = (file: File, kind: "image" | "document") => {
  const types = kind === "image" ? IMAGE_TYPES : DOCUMENT_TYPES;
  if (!types.includes(file.type)) return kind === "image" ? "Choose a JPG, PNG or WebP image." : "Choose a PDF, JPG or PNG file.";
  return file.size > MAX_FILE_BYTES ? "Choose a file under 4 MB." : undefined;
};

export function checkBirthDate(value: string, today: Date) {
  if (!value) return undefined;
  if (!isDate(value) || value < "1925-01-01") return "Enter a real date.";
  const latest = new Date(today);
  latest.setFullYear(latest.getFullYear() - 10);
  return new Date(value) > latest ? "Check the year of your birth date." : undefined;
}

export const checkWebsite = (value: string) =>
  !value || /^(https?:\/\/)?[\w-]+(\.[\w-]+)+([/?#]\S*)?$/i.test(value) ? undefined : "Enter an address like www.company.com.";

export function checkExperience(e: Experience): Errors {
  return clean({
    job_title: e.job_title.trim() ? undefined : "Enter your job title.",
    company_name: e.company_name.trim() ? undefined : "Enter the company name.",
    start_date: isDate(e.start_date) ? undefined : "Choose a start date.",
    end_date: e.is_current ? undefined
      : !isDate(e.end_date) ? "Choose an end date, or tick that you still work here."
      : isDate(e.start_date) && e.end_date < e.start_date ? "The end date is before the start date." : undefined,
  });
}

export function checkEducation(e: Education): Errors {
  return clean({
    degree: e.degree ? undefined : "Choose a level.",
    field_of_study: e.field_of_study.trim() ? undefined : "Enter what you studied.",
    institution: e.institution.trim() ? undefined : "Enter the school or college.",
    start_year: !e.start_year || isYear(e.start_year) ? undefined : "Enter a year like 2019.",
    graduation_year: e.is_current || !e.graduation_year ? undefined
      : !isYear(e.graduation_year) ? "Enter a year like 2023."
      : isYear(e.start_year) && e.graduation_year < e.start_year ? "This is before the start year." : undefined,
  });
}

export { clean as cleanErrors };
