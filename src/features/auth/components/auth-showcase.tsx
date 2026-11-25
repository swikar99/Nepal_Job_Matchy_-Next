import { HeartIcon, MapPinIcon } from "lucide-react";
import { JobImage } from "@/features/jobs/components/job-card";
import { getJobs } from "@/features/jobs/queries";
import type { Role } from "../types";
import { getT } from "@/i18n/server";

const CHIP: Record<Role, { title: string; text: string }> = {
  jobseeker: { title: "It's a match", text: "Say hello to start the chat" },
  employer: { title: "It's a match", text: "Start chatting with your candidate" },
};

/** A decorative match scene built from the latest real listings. */
export async function AuthShowcase({ role }: { role: Role }) {
  const tr = await getT();
  const jobs = ((await getJobs()) ?? []).filter((job) => job.image);
  if (jobs.length === 0) return null;
  const front = jobs[role === "employer" ? 2 % jobs.length : 1 % jobs.length];
  const back = jobs.find((job) => job.slug !== front.slug);

  return (
    <div aria-hidden className="relative mx-auto aspect-[4/5] w-full max-w-64 xl:max-w-72">
      {back && (
        <div className="absolute inset-0 translate-x-6 rotate-6 overflow-hidden rounded-3xl opacity-60 shadow-2xl">
          <JobImage job={back} sizes="288px" eager />
          <div className="absolute inset-0 bg-primary-900/40" />
        </div>
      )}
      <div className="absolute inset-0 -rotate-3 overflow-hidden rounded-3xl bg-white text-foreground shadow-2xl ring-1 ring-white/20">
        <div className="relative h-[66%]"><JobImage job={front} sizes="288px" eager /></div>
        <div className="p-4">
          <p className="truncate text-xs text-muted-foreground">{front.company}</p>
          <p className="truncate font-heading text-lg font-bold">{front.title}</p>
          <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
            <MapPinIcon className="size-3.5 shrink-0" />
            <span className="truncate">{front.location}</span>
          </p>
        </div>
      </div>
      <div className="absolute -bottom-7 -left-6 flex items-center gap-3 rounded-2xl border border-white/20 bg-primary-900/80 py-3 pr-5 pl-3 shadow-2xl backdrop-blur-md">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-accent text-accent-foreground">
          <HeartIcon className="size-5 fill-current" />
        </span>
        <span>
          <span className="block font-heading font-bold text-white">{tr(CHIP[role].title)}</span>
          <span className="block text-xs text-primary-100">{tr(CHIP[role].text)}</span>
        </span>
      </div>
    </div>
  );
}
