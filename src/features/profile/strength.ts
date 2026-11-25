import type { EmployerSetupData, JobseekerSetupData } from "./types";

/** The same points the JobMatchy app uses for profile completion. */
export function jobseekerStrength(d: JobseekerSetupData) {
  return [
    [d.full_name, 20], [d.bio, 20], [d.skills.length, 20],
    [d.experiences.length, 15], [d.educations.length, 15], [d.dob && d.gender, 10],
  ].reduce((sum, [done, points]) => sum + (done ? Number(points) : 0), 0);
}

export function employerStrength(d: EmployerSetupData) {
  const fields = [d.full_name, d.description, d.industry_type, d.hasLogo, d.hr_name, d.hr_phone, d.hr_position, d.hr_bio];
  return Math.round((fields.filter(Boolean).length / fields.length) * 100);
}
