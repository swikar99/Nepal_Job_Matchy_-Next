import { Suspense } from "react";
import { Hero } from "@/features/marketing/home/hero";
import { HiringNow, LatestJobs, LatestJobsSkeleton, Places } from "@/features/marketing/home/live-jobs";
import { Closing, Employers, Features, HowItWorks } from "@/features/marketing/home/story";
import { pageMetadata } from "@/i18n/metadata";

export const generateMetadata = pageMetadata({
  alternates: { canonical: "/" },
  title: "Find Jobs and Hire in Nepal",
  description: "Find jobs across all 77 districts of Nepal. No CV needed: make a profile, match with employers and chat directly.",
});

export default function HomePage() {
  return (
    <>
      <Hero />
      <Suspense fallback={<div className="h-28" />}><HiringNow /></Suspense>
      <Suspense fallback={<LatestJobsSkeleton />}><LatestJobs /></Suspense>
      <HowItWorks />
      <Features />
      <Suspense><Places /></Suspense>
      <Employers />
      <Closing />
    </>
  );
}
