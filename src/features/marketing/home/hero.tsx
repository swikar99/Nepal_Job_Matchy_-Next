import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { toPhotoJob } from "@/features/jobs/components/job-photo-card";
import { JobSearchForm } from "@/features/jobs/components/job-search-form";
import { SwipeDeck } from "@/features/jobs/components/swipe-deck";
import { getJobs } from "@/features/jobs/queries";
import { cn } from "@/lib/utils";
import { useT } from "#i18n";

async function Deck() {
  const jobs = ((await getJobs()) ?? []).filter((job) => job.image).map(toPhotoJob);
  if (jobs.length === 0) {
    return <Image src="/images/app-hand.webp" alt="" width={900} height={800} preload className="mx-auto w-full max-w-md" />;
  }
  return <SwipeDeck jobs={jobs} />;
}

/*
 * The hero fills the first screen under the 4.5rem header, up to a point, and the deck
 * takes its size from the screen's height. --photo is how strongly the top card's photo
 * shows through the navy: 0 hides it, 1 shows it fully.
 */
const SIZES = "[--card:clamp(10.5rem,25svh,15rem)] sm:[--card:clamp(11.5rem,29svh,18rem)] 2xl:[--card:clamp(12rem,31svh,22rem)] [--photo:0.6]";

export function Hero() {
  const tr = useT();
  return (
    <section className="p-2 sm:p-3">
      <div className={cn("relative isolate flex min-h-[min(calc(100svh-5.5rem),44rem)] flex-col justify-center overflow-hidden rounded-[2rem] bg-primary-900 px-4 py-[clamp(1.75rem,5svh,4rem)] text-center text-white sm:min-h-[min(calc(100svh-6rem),52rem)] sm:px-6 lg:rounded-[2.5rem] 2xl:min-h-[min(calc(100svh-6rem),62rem)]", SIZES)}>
        <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(60rem_34rem_at_50%_105%,var(--color-primary-500),transparent_70%),radial-gradient(44rem_30rem_at_0%_0%,var(--color-primary-800),transparent_70%),radial-gradient(44rem_30rem_at_100%_0%,var(--color-primary-700),transparent_70%)]" />
        <h1 className="rise mx-auto max-w-5xl font-heading text-[length:clamp(2.25rem,11vw,2.75rem)] leading-[1.02] font-bold tracking-[-0.035em] text-balance sm:text-6xl xl:text-[4.25rem] 2xl:max-w-6xl 2xl:text-[4.75rem]">
          {tr("Swipe right on your")}{" "}<span className="text-accent">{tr("next job")}</span>
        </h1>
        <p className="rise mx-auto mt-4 max-w-xl [--i:1] text-base leading-relaxed text-balance text-primary-100 sm:text-lg">
          {tr("No CV needed. Match with employers across Nepal, chat directly and start working.")}
        </p>
        <div className="rise mx-auto mt-[clamp(1rem,2.5svh,1.75rem)] w-full max-w-lg [--i:2]"><JobSearchForm /></div>
        <p className="rise mt-4 text-primary-100 [--i:3]">
          {tr("Hiring?")}{" "}
          <Link href="/employer-register" className="-my-3 inline-block py-3 font-semibold text-white underline decoration-accent decoration-2 underline-offset-4 hover:text-accent">
            {tr("Post your first job free")}
          </Link>
        </p>
        <div className="mt-[clamp(1.25rem,3.5svh,2.5rem)]">
          <Suspense fallback={<div className="mx-auto aspect-[3/4] w-(--card) rounded-[1.75rem] bg-white/5" />}>
            <Deck />
          </Suspense>
        </div>
      </div>
    </section>
  );
}
