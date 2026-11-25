import { Empty, statusLabel } from "@/features/jobseeker/components/ui";
import type { Applicant } from "../types";
import { ApplicantCard } from "./applicant-card";
import { FilterTabs } from "./tabs";
import { useT } from "#i18n";

const ORDER = ["applied", "shortlisted", "hired", "rejected"];

export const ApplicantCards = ({ applicants, showJob }: { applicants: Applicant[]; showJob?: boolean }) => (
  <ul className="grid grid-cols-1 items-start gap-4 min-[110rem]:grid-cols-2">{applicants.map((a) => <ApplicantCard key={a.id} applicant={a} showJob={showJob} />)}</ul>
);

/** Says which jobs' applications couldn't be read, so nobody thinks they're seeing everyone. */
export function MissingApplicants({ jobs }: { jobs: string[] }) {
  const tr = useT();
  return jobs.length > 0 && <p role="status" className="mb-6 rounded-2xl bg-matchy-yellow-100 px-5 py-4">{tr("We couldn't load the people who applied for: {0}. Refresh the page to try again.", jobs.join(", "))}</p>;
}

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
