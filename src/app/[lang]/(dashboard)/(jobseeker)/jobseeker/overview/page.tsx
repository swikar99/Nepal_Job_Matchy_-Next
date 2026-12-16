import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRightIcon, BookmarkIcon, FileTextIcon, MessageCircleIcon, SparklesIcon } from "lucide-react";
import { Rings } from "@/components/marketing/rings";
import { Button } from "@/components/ui/button";
import { formatDate } from "@/features/jobs/format";
import { MyJobCard } from "@/features/jobseeker/components/my-job-card";
import { Card, Empty, Loading, StatTiles, Status, Strength, Unavailable } from "@/features/jobseeker/components/ui";
import { countMessages, loadApplications, loadMatches, loadMyJobs, loadProfile, loadSavedJobs } from "@/features/jobseeker/queries";
import { getT } from "@/i18n/server";
import { pageMetadata } from "@/i18n/metadata";

export const generateMetadata = pageMetadata({ title: "Overview" });

async function Overview() {
  const tr = await getT();
  const [profile, applications, saved, matches, messages] = await Promise.all([
    loadProfile(), loadApplications(), loadSavedJobs(), loadMatches(), countMessages(),
  ]);
  if (!profile) return <Unavailable what={tr("Your details")} />;

  const matched = matches?.matches.slice(0, 3).map((m) => m.job) ?? [];
  const suggested = matched.length > 0 ? matched : ((await loadMyJobs()) ?? []).slice(0, 3);
  const first = profile.name.split(" ")[0];
  const stats = [
    { label: tr("Applications"), value: applications?.length, href: "/jobseeker/applications", icon: FileTextIcon },
    { label: tr("Matches"), value: matches?.matches.length, href: "/jobseeker/matches", icon: SparklesIcon },
    { label: tr("Saved jobs"), value: saved?.length, href: "/jobseeker/saved-jobs", icon: BookmarkIcon },
    { label: tr("Unread messages"), value: messages, href: "/jobseeker/chat", icon: MessageCircleIcon },
  ];

  return (
    <div className=" wspace-y-6 sm:space-y-8">
      <section className="bg-stage relative isolate grid grid-cols-1 items-end gap-8 overflow-hidden rounded-[2rem] p-6 text-white shadow-lift sm:p-10 xl:grid-cols-[minmax(0,1fr)_20rem_auto]">
        <Rings className="-top-24 -right-32 -z-10 w-[34rem] text-white/[0.05]" />
        <div>
          <h1 className="font-heading text-3xl leading-tight font-bold tracking-[-0.025em] sm:text-4xl xl:text-5xl whitespace-nowrap">{first ? tr("Hello, {0}", first) : tr("Hello")}</h1>
          <p className="mt-3 text-lg text-primary-100 whitespace-nowrap">
            {profile.strength < 100 ? tr("A full profile gets you better matches.") : tr("Your profile is complete and ready to match.")}
          </p>
          <div className="flex flex-col-6 gap-4 whitespace-nowrap  mt-1">

          <Button asChild size="xl" variant="accent" className="flex flex-col-6 mt-4 gap-2 whitespace-nowrap">
            <Link href={profile.strength < 100 ? "/jobseeker/profile/edit" : "/jobseeker/jobs"}>{profile.strength < 100 ? tr("Complete your profile") : tr("Find jobs")}</Link>
          </Button>
          <Strength value={profile.strength} className="rounded-3xl bg-white/10 p-2 px-5" />
</div>
        </div>
            
        <Image src="/images/mascot.webp" alt="" width={700} height={700} loading="eager" className="w-44 max-xl:hidden mx-35" />
      </section>

      <StatTiles stats={stats} />

      <section>
        <div className="mb-5 flex items-center justify-between gap-4">
          <h2 className="font-heading text-2xl font-bold tracking-tight sm:text-3xl">{matched.length > 0 ? tr("Best matches for you") : tr("New jobs")}</h2>
          <Link href={matched.length > 0 ? "/jobseeker/matches" : "/jobseeker/jobs"} className="flex min-h-11 shrink-0 items-center gap-1.5 font-semibold text-primary hover:underline">{tr("See all")}{" "}<ArrowRightIcon aria-hidden className="size-4" /></Link>
        </div>
        {suggested.length > 0 ? (
          <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">{suggested.map((job) => <li key={job.slug}><MyJobCard job={job} eager /></li>)}</ul>
        ) : (
          <Empty title={tr("No jobs to show yet")} text={tr("New openings appear here as employers post them.")} />
        )}
      </section>

      {applications && applications.length > 0 && (
        <Card>
          <div className="mb-3 flex items-center justify-between gap-4">
            <h2 className="font-heading text-2xl font-bold tracking-tight sm:text-3xl">{tr("Recent applications")}</h2>
            <Link href="/jobseeker/applications" className="flex min-h-11 shrink-0 items-center font-semibold text-primary hover:underline">{tr("See all")}</Link>
          </div>
          <ul className="divide-y">
            {applications.slice(0, 4).map((a) => (
              <li key={a.id} className="flex items-center gap-4 py-4">
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-semibold">{a.title}</span>
                  <span className="block truncate text-sm text-muted-foreground">{[a.company, a.appliedAt && tr(formatDate(a.appliedAt))].filter(Boolean).join(" · ")}</span>
                </span>
                <Status status={a.status} />
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  );
}

// The boundary belongs to the page, so moving between dashboard pages never waits.
export default function OverviewPage() {
  return <Suspense fallback={<Loading />}><Overview /></Suspense>;
}
