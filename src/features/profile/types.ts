export type Option = { id: number; name: string };
export type Errors = Record<string, string | undefined>;
export type SaveResult = { ok: true; data?: unknown } | { ok: false; message?: string; errors?: Errors; expired?: boolean };

export type Experience = { job_title: string; company_name: string; employment_type: string; industry: string; location: string; start_date: string; end_date: string; is_current: boolean; description: string };
export type Education = { degree: string; field_of_study: string; institution: string; start_year: string; graduation_year: string; is_current: boolean };
export type Language = { language: string; proficiency: number };

export type JobseekerSetupData = {
  full_name: string;
  phone: string;
  dob: string;
  gender: string;
  bio: string;
  hasPhoto: boolean;
  province: string;
  district: string;
  municipality: string;
  area: string;
  skills: string[];
  titles: string[];
  workTypes: string[];
  experiences: string[];
  educations: string[];
  languages: string[];
};

export type EmployerSetupData = {
  full_name: string;
  industry_type: string;
  organization_type: string;
  company_size: string;
  founded_year: string;
  website: string;
  description: string;
  vision: string;
  hasLogo: boolean;
  hr_name: string;
  hr_position: string;
  hr_phone: string;
  hr_address: string;
  hr_bio: string;
  pan_number: string;
  company_registration_number: string;
  hasPanDocument: boolean;
  hasRegistrationDocument: boolean;
};
