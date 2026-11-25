import { Suspense } from "react";
import { FIRST_ROW } from "@/features/jobs/components/job-card";
import { MyJobCard } from "@/features/jobseeker/components/my-job-card";
import { Empty, Loading, PageTitle, ScoreRing, Unavailable } from "@/features/jobseeker/components/ui";
import { loadMatches } from "@/features/jobseeker/queries";
import { getT } from "@/i18n/server";
import { pageMetadata } from "@/i18n/metadata";

export const generateMetadata = pageMetadata({ title: "Matches" });

async function Matches() {
  const tr = await getT();
  const result = await loadMatches();
  return (
    <>
      <PageTitle tone="sky" title={tr("Your matches")} lead={tr("Jobs ranked by how well they fit your profile.")} />
      {!result ? <Unavailable what={tr("Matches")} /> : result.incomplete ? (
        <Empty title={tr("Tell us a little more")} text={tr("Add your phone, skills, location and the work you want, and we'll start matching.")} action={{ label: "Complete your profile", href: "/jobseeker/profile/edit" }} />
      ) : result.matches.length === 0 ? (
        <Empty title={tr("No matches yet")} text={tr("We'll show jobs here as soon as they fit your profile.")} action={{ label: "Browse all jobs", href: "/jobseeker/jobs" }} />
      ) : (
        <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {result.matches.map(({ job, score, parts }, i) => (
            <li key={job.slug}>
              <MyJobCard
                job={job}
                eager={i < FIRST_ROW}
                footer={
                  <div className="mt-5 flex items-center gap-4 border-t pt-5">
                    <ScoreRing value={score} size={68} />
                    {parts.length > 0 && (
                      <dl className="flex min-w-0 flex-wrap gap-x-4 gap-y-1 text-sm">
                        {parts.map((p) => <div key={p.label} className="flex gap-1.5"><dt className="text-muted-foreground capitalize">{tr(p.label)}</dt><dd className="font-semibold tabular-nums">{p.value}%</dd></div>)}
                      </dl>
                    )}
                  </div>
                }
              />
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

// The boundary belongs to the page, so moving between dashboard pages never waits.
export default function MatchesPage() {
  return <Suspense fallback={<Loading />}><Matches /></Suspense>;
}
