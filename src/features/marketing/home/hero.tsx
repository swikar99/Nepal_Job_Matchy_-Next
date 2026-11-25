import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { JobPhotoCard, toPhotoJob } from "@/features/jobs/components/job-photo-card";
import { JobSearchForm } from "@/features/jobs/components/job-search-form";
import { SwipeDeck } from "@/features/jobs/components/swipe-deck";
import { getJobs } from "@/features/jobs/queries";
import { useT } from "#i18n";

// Cards fanned out beside the deck, on wide screens.
const FAN = [
  "xl:block right-[calc(50%+17.5rem)] -rotate-[8deg] translate-y-8",
  "xl:block left-[calc(50%+17.5rem)] rotate-[8deg] translate-y-8",
  "min-[90rem]:block right-[calc(50%+31rem)] -rotate-[15deg] translate-y-28",
  "min-[90rem]:block left-[calc(50%+31rem)] rotate-[15deg] translate-y-28",
];

async function Deck() {
  const jobs = ((await getJobs()) ?? []).filter((job) => job.image).map(toPhotoJob);
  if (jobs.length === 0) {
    return <Image src="/images/app-hand.webp" alt="" width={900} height={800} preload className="mx-auto w-full max-w-md" />;
  }
  const fan = jobs.length >= 7 ? jobs.slice(-FAN.length) : [];
  const deck = jobs.slice(0, jobs.length - fan.length);
  return (
    <>
      <div className="relative">
        {fan.map((job, i) => (
          <div key={job.slug} className={`absolute top-0 hidden w-52 ${FAN[i]}`}>
            <JobPhotoCard job={job} eager sizes="208px" className="aspect-[3/4] opacity-80 shadow-2xl ring-1 ring-white/10 transition-opacity hover:opacity-100" />
          </div>
        ))}
      </div>
      {/* Outside the box above so its backdrop fills the whole hero. */}
      <SwipeDeck jobs={deck} />
    </>
  );
}

export function Hero() {
  const tr = useT();
  return (
    <section className="p-2 sm:p-3">
      <div className="relative isolate overflow-hidden rounded-[2rem] bg-primary-900 px-4 pt-12 pb-12 text-center text-white sm:px-6 sm:pt-20 sm:pb-16 lg:rounded-[2.5rem]">
        <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(60rem_34rem_at_50%_105%,var(--color-primary-500),transparent_70%),radial-gradient(44rem_30rem_at_0%_0%,var(--color-primary-800),transparent_70%),radial-gradient(44rem_30rem_at_100%_0%,var(--color-primary-700),transparent_70%)]" />
        <h1 className="mx-auto max-w-5xl font-heading text-[length:clamp(2.5rem,13vw,3rem)] leading-[0.98] font-bold tracking-[-0.03em] text-balance sm:text-7xl xl:text-[5.5rem]">
          {tr("Swipe right on your")}{" "}<span className="text-accent">{tr("next job")}</span>
        </h1>
        <p className="mx-auto mt-6 max-w-xl text-lg leading-relaxed text-pretty text-primary-100 sm:text-xl">
          {tr("No CV needed. Match with employers across Nepal, chat directly and start working.")}
        </p>
        <div className="mx-auto mt-8 max-w-lg"><JobSearchForm /></div>
        <p className="mt-5 text-primary-100">
          {tr("Hiring?")}{" "}
          <Link href="/employer-register" className="-my-3 inline-block py-3 font-semibold text-white underline decoration-accent decoration-2 underline-offset-4 hover:text-accent">
            {tr("Post your first job free")}
          </Link>
        </p>
        <div className="mt-10 sm:mt-14">
          <Suspense fallback={<div className="mx-auto aspect-[3/4] w-66 rounded-[1.75rem] bg-white/5 sm:w-76" />}>
            <Deck />
          </Suspense>
        </div>
      </div>
    </section>
  );
}
