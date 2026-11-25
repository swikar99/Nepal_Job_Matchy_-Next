import { Suspense } from "react";
import Link from "next/link";
import { JobImage } from "@/features/jobs/components/job-card";
import { formatDate } from "@/features/jobs/format";
import { Empty, Loading, PageTitle, Status, statusLabel, Unavailable } from "@/features/jobseeker/components/ui";
import { loadApplications } from "@/features/jobseeker/queries";
import { cn } from "@/lib/utils";
import { getT } from "@/i18n/server";
import { pageMetadata } from "@/i18n/metadata";

export const generateMetadata = pageMetadata({ title: "Applications" });

async function Applications({ searchParams }: PageProps<"/[lang]/jobseeker/applications">) {
  const tr = await getT();
  const raw = (await searchParams).status;
  const chosen = typeof raw === "string" ? raw : "";
  const all = await loadApplications();
  if (!all) return <><PageTitle tone="navy" title={tr("Applications")} /><Unavailable what={tr("Applications")} /></>;

  const statuses = [...new Set(all.map((a) => a.status))];
  const shown = chosen ? all.filter((a) => a.status === chosen) : all;
  const tabs = [{ value: "", label: tr("All"), count: all.length }, ...statuses.map((s) => ({ value: s, label: statusLabel(s), count: all.filter((a) => a.status === s).length }))];

  return (
    <>
      <PageTitle tone="navy" title={tr("Applications")} lead={tr("Where each of your applications stands.")} />
      {all.length === 0 ? (
        <Empty title={tr("No applications yet")} text={tr("When you apply for a job, you can follow it here.")} action={{ label: "Find jobs", href: "/jobseeker/jobs" }} />
      ) : (
        <>
          <nav aria-label={tr("Application status")} className="-mx-4 mb-6 flex gap-2 overflow-x-auto px-4 py-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0">
            {tabs.map(({ value, label, count }) => (
              <Link key={value} href={value ? `/jobseeker/applications?status=${encodeURIComponent(value)}` : "/jobseeker/applications"} aria-current={value === chosen ? "page" : undefined}
                className={cn("shrink-0 rounded-full border px-4 py-2.5 font-semibold md:py-2 transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50", value === chosen ? "border-primary bg-primary text-white" : "bg-card hover:bg-primary-50")}>
                {tr(label)} <span className="tabular-nums opacity-70">{count}</span>
              </Link>
            ))}
          </nav>
          {shown.length === 0 && <Empty title={tr("Nothing with that status")} text={tr("Choose another status to see your applications.")} mascot={false} />}
          <ul className="space-y-4">
            {shown.map((a, i) => (
              <li key={a.id} className="relative flex flex-wrap items-center gap-4 rounded-3xl border bg-card p-4 shadow-soft transition-shadow duration-300 hover:shadow-lift has-focus-visible:ring-3 has-focus-visible:ring-ring/50 sm:gap-6">
                <div className="relative size-20 shrink-0 overflow-hidden rounded-2xl bg-primary-50 sm:h-24 sm:w-36"><JobImage job={a} eager={i < 6} sizes="144px" /></div>
                <div className="min-w-0 flex-1 basis-36">
                  <h2 className="font-heading text-lg leading-snug font-semibold">
                    {a.slug ? <Link href={`/jobseeker/jobs/${a.slug}`} className="outline-none after:absolute after:inset-0 hover:text-primary">{a.title}</Link> : a.title}
                  </h2>
                  <p className="truncate text-muted-foreground">{[a.company, a.location].filter(Boolean).join(" · ")}</p>
                  {a.appliedAt && <p className="mt-1 text-sm text-muted-foreground">{tr("Applied {0}", formatDate(a.appliedAt))}</p>}
                </div>
                <Status status={a.status} />
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  );
}

// The boundary belongs to the page, so moving between dashboard pages never waits.
export default function ApplicationsPage(props: PageProps<"/[lang]/jobseeker/applications">) {
  return <Suspense fallback={<Loading />}><Applications {...props} /></Suspense>;
}
