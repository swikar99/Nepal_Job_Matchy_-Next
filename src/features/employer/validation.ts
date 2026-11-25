import { toText } from "@/features/rich-text/clean";
import type { JobFormData } from "./types";

const isDate = (value: string) => /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value));
const isMoney = (value: string) => /^[1-9]\d{0,8}$/.test(value);

export function checkJob(f: JobFormData, minimumSalary: number, isNew: boolean): Record<string, string> {
  const low = f.workType === "full_time" && minimumSalary > 0 && f.salaryKind !== "negotiable" && isMoney(f.min) && Number(f.min) < minimumSalary;
  const problems: Record<string, string | false> = {
    title: !f.title && "Enter a job title.",
    industry: !f.industry && "Choose an industry.",
    location: !f.location && "Enter where the job is.",
    vacancies: !/^[1-9]\d{0,3}$/.test(f.vacancies) && "Enter how many people you need.",
    workDate: f.workType === "one_day" && !isDate(f.workDate) && "Choose the day of work.",
    startDate: f.startDate !== "" && !isDate(f.startDate) && "Choose a real date.",
    min: f.salaryKind !== "negotiable" && (!isMoney(f.min) ? "Enter an amount in NPR." : low && `Full-time jobs must pay at least NPR ${minimumSalary.toLocaleString("en-IN")}.`),
    max: f.salaryKind === "range" && (!isMoney(f.max) ? "Enter an amount in NPR." : Number(f.max) <= Number(f.min) && "Enter more than the lowest pay."),
    description: toText(f.description).length < 30 && "Describe the job in a few sentences.",
    skills: f.skills.length === 0 && "Add at least one skill.",
    subscription: isNew && !/^[1-9]\d*$/.test(f.subscription) && "Choose a plan to post with.",
  };
  return Object.fromEntries(Object.entries(problems).filter((entry): entry is [string, string] => Boolean(entry[1])));
}
