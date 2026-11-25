import { MailIcon, MapPinIcon, PhoneIcon } from "lucide-react";
import { Avatar } from "@/components/dashboard/avatar";
import { formatDate } from "@/features/jobs/format";
import { ScoreRing, Status } from "@/features/jobseeker/components/ui";
import type { Applicant } from "../types";
import { ApplicantActions, SaveApplicant } from "./applicant-actions";
import { useT } from "#i18n";

const contact = "flex min-h-11 items-center gap-2 break-all lg:min-h-0 text-primary hover:underline";

export function ApplicantCard({ applicant: a, showJob }: { applicant: Applicant; showJob?: boolean }) {
  const tr = useT();
  return (
    <li className="min-w-0 rounded-3xl border bg-card p-5 shadow-soft transition-shadow duration-300 hover:shadow-lift sm:p-7">
      <div className="flex flex-wrap items-start gap-4 sm:items-center">
        <Avatar name={a.name} photo={a.photo} size={72} />
        <div className="min-w-0 flex-1 basis-36">
          <h2 className="font-heading text-xl font-bold tracking-tight sm:text-2xl">{a.name}</h2>
          {a.headline && <p>{a.headline}</p>}
          <p className="text-muted-foreground">{[showJob && a.jobTitle && tr("For {0}", a.jobTitle), a.appliedAt && tr("Applied {0}", formatDate(a.appliedAt))].filter(Boolean).join(" · ")}</p>
        </div>
        <div className="flex items-center gap-3 max-sm:w-full">
          {a.score !== null && <ScoreRing value={a.score} />}
          <Status status={a.status} />
          <span className="max-sm:ml-auto"><SaveApplicant id={a.id} name={a.name} savedId={a.savedId} /></span>
        </div>
      </div>

      {a.skills.length > 0 && <ul aria-label={tr("Skills")} className="mt-4 flex flex-wrap gap-2">{a.skills.slice(0, 8).map((s) => <li key={s} className="max-w-full rounded-full bg-primary-50 px-3 py-1 text-sm font-medium text-primary">{s}</li>)}</ul>}

      <div className="mt-5 grid grid-cols-2 gap-2 border-t pt-5 sm:flex sm:flex-wrap">
        <ApplicantActions id={a.id} name={a.name} status={a.status} />
      </div>
      <details className="group mt-4">
        <summary className="inline-flex min-h-11 cursor-pointer md:min-h-0 items-center rounded font-semibold text-primary outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"><span className="group-open:hidden">{tr("View details")}</span><span className="hidden group-open:inline">{tr("Hide details")}</span></summary>
        <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="space-y-4">
            {a.bio && <p className="leading-relaxed whitespace-pre-line">{a.bio}</p>}
            {a.coverLetter && <div><h3 className="font-semibold">{tr("Message")}</h3><p className="mt-1 leading-relaxed whitespace-pre-line">{a.coverLetter}</p></div>}
            <dl className="space-y-2">
              {([[tr("Experience"), a.experience], [tr("Education"), a.education], [tr("Languages"), a.languages]] as const).map(([label, items]) => items.length > 0 && (
                <div key={label}><dt className="text-sm text-muted-foreground">{label}</dt>{items.map((item, i) => <dd key={i} className="font-medium">{item}</dd>)}</div>
              ))}
            </dl>
            <ul className="space-y-2">
              {a.email && <li><a href={`mailto:${a.email}`} className={contact}><MailIcon aria-hidden className="size-4 shrink-0" />{a.email}</a></li>}
              {a.phone && <li><a href={`tel:${a.phone}`} className={contact}><PhoneIcon aria-hidden className="size-4 shrink-0" />{a.phone}</a></li>}
              {a.place && <li className="flex items-center gap-2"><MapPinIcon aria-hidden className="size-4 shrink-0" />{a.place}</li>}
            </ul>
          </div>
          {a.videoUrl ? <video src={a.videoUrl} controls preload="metadata" aria-label={tr("Video from {0}", a.name)} className="aspect-video w-full rounded-2xl bg-primary-900" /> : <p className="flex min-h-32 items-center justify-center rounded-2xl bg-primary-50 p-6 text-center text-muted-foreground">{tr("No video with this application.")}</p>}
        </div>
      </details>
    </li>
  );
}
