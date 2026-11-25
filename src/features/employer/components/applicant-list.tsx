import { Empty, statusLabel } from "@/features/jobseeker/components/ui";
import type { Applicant } from "../types";
import { ApplicantCard } from "./applicant-card";
import { FilterTabs } from "./tabs";
import { useT } from "#i18n";

const ORDER = ["applied", "reviewed", "shortlisted", "hired", "rejected"];

export const ApplicantCards = ({ applicants, showJob }: { applicants: Applicant[]; showJob?: boolean }) => (
  <ul className="grid grid-cols-1 items-start gap-4 min-[110rem]:grid-cols-2">{applicants.map((a) => <ApplicantCard key={a.id} applicant={a} showJob={showJob} />)}</ul>
);

export function ApplicantList({ applicants, base, status, showJob }: { applicants: Applicant[]; base: string; status: string; showJob?: boolean }) {
  const tr = useT();
  const shown = status ? applicants.filter((a) => a.status === status) : applicants;
  const tabs = [
    { value: "", label: tr("All"), count: applicants.length },
    ...ORDER.map((value) => ({ value, label: value === "applied" ? tr("New") : statusLabel(value), count: applicants.filter((a) => a.status === value).length })).filter(({ count, value }) => count > 0 || value === status),
  ];
  return (
    <>
      <FilterTabs label={tr("Application status")} base={base} current={status} tabs={tabs} />
      {shown.length > 0 ? <ApplicantCards applicants={shown} showJob={showJob} /> : <Empty title={tr("Nobody here yet")} text={tr("No applications have this status.")} mascot={false} />}
    </>
  );
}
