"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { HeartIcon, XIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { JobImage } from "./job-card";
import { JobPhotoText, type PhotoJob } from "./job-photo-card";
import { useT } from "#i18n";

const THRESHOLD = 90;
const CARD_SIZES = "304px";

/**
 * The top card's photo, blurred and darkened to fill the nearest positioned ancestor.
 * The next photo waits, loaded but hidden, so it fades in over the ones already passed.
 */
function Backdrop({ jobs, index }: { jobs: PhotoJob[]; index: number }) {
  const first = Math.max(0, index - 2);
  const layers = Array.from({ length: index + 2 - first }, (_, i) => first + i);
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
      {layers.map((n) => (
        <div
          key={n}
          className={cn("absolute -inset-16 blur-2xl brightness-70 saturate-200 transition-opacity duration-500 ease-out motion-reduce:transition-none", n > index && "opacity-0")}
        >
          {/* Same size as the card, so both share one download. */}
          <JobImage job={jobs[n % jobs.length]} sizes={CARD_SIZES} eager />
        </div>
      ))}
      <div className="absolute inset-0 bg-linear-to-b from-primary-900/65 via-primary-900/55 to-primary-900/10" />
    </div>
  );
}

/** Real listings you can swipe: left skips, right opens the job. The backdrop follows the top card. */
export function SwipeDeck({ jobs }: { jobs: PhotoJob[] }) {
  const tr = useT();
  const router = useRouter();
  const [top, setTop] = useState(0);
  const [drag, setDrag] = useState(0);
  const [leaving, setLeaving] = useState(false);
  const startX = useRef<number | null>(null);

  const current = jobs[top % jobs.length];
  const visible = Array.from({ length: Math.min(2, jobs.length) }, (_, i) => jobs[(top + i) % jobs.length]);

  function skip() {
    if (leaving || jobs.length < 2) return;
    setLeaving(true);
    setDrag(-520);
    setTimeout(() => {
      setTop((n) => n + 1);
      setDrag(0);
      setLeaving(false);
    }, 240);
  }

  function release() {
    if (startX.current === null) return;
    startX.current = null;
    if (drag > THRESHOLD) router.push(`/jobs/${current.slug}`);
    else if (drag < -THRESHOLD) return skip();
    setDrag(0);
  }

  const round = "flex items-center justify-center rounded-full shadow-xl transition-transform outline-none hover:scale-105 focus-visible:ring-4 focus-visible:ring-white/60 motion-reduce:transition-none";

  return (
    <>
      <Backdrop jobs={jobs} index={leaving ? top + 1 : top} />
      <div
        role="group"
        aria-label={tr("Swipe through open jobs")}
        className="relative z-10 grid grid-cols-2 items-center justify-center justify-items-center gap-x-5 gap-y-7 sm:grid-cols-[auto_auto_auto] sm:gap-x-8"
      >
        <div className="relative col-span-2 aspect-[3/4] w-66 sm:order-2 sm:col-span-1 sm:w-76">
          {visible.map((job, i) => {
            const isTop = i === 0;
            const dragging = isTop && drag !== 0 && !leaving;
            return (
              <div
                key={`${job.slug}-${top + i}`}
                aria-hidden={!isTop}
                className={cn(
                  "absolute inset-0 overflow-hidden rounded-[1.75rem] bg-primary-800 shadow-2xl ring-1 ring-white/15 select-none",
                  isTop && "cursor-grab touch-pan-y active:cursor-grabbing",
                  !dragging && "transition-transform duration-[240ms] ease-out motion-reduce:transition-none",
                )}
                style={{
                  zIndex: 2 - i,
                  transform: isTop ? `translateX(${drag}px) rotate(${drag / 24}deg)` : "translateY(14px) scale(0.95)",
                }}
                {...(isTop && {
                  onPointerDown: (e: React.PointerEvent<HTMLDivElement>) => {
                    if (leaving) return;
                    startX.current = e.clientX;
                    e.currentTarget.setPointerCapture(e.pointerId);
                  },
                  onPointerMove: (e: React.PointerEvent<HTMLDivElement>) => {
                    if (startX.current !== null) setDrag(e.clientX - startX.current);
                  },
                  onPointerUp: release,
                  onPointerCancel: () => {
                    startX.current = null;
                    setDrag(0);
                  },
                })}
              >
                <JobImage job={job} sizes={CARD_SIZES} eager />
                <JobPhotoText job={job} />
                {isTop && Math.abs(drag) > 24 && !leaving && (
                  <span
                    className={cn(
                      "absolute top-5 rounded-xl px-4 py-1.5 font-heading text-lg font-bold",
                      drag > 0 ? "left-5 -rotate-12 bg-accent text-accent-foreground" : "right-5 rotate-12 bg-white text-foreground",
                    )}
                  >
                    {drag > 0 ? tr("View job") : tr("Skip")}
                  </span>
                )}
              </div>
            );
          })}
        </div>
        <button
          type="button"
          onClick={skip}
          disabled={jobs.length < 2}
          aria-label={tr("Skip {0}", current.title)}
          className={cn(round, "size-16 justify-self-end border border-white/25 bg-white/10 text-white backdrop-blur-md sm:order-1")}
        >
          <XIcon className="size-7" />
        </button>
        <Link
          href={`/jobs/${current.slug}`}
          aria-label={tr("View {0} at {1}", current.title, current.company)}
          className={cn(round, "size-16 justify-self-start bg-accent text-accent-foreground sm:order-3")}
        >
          <HeartIcon className="size-7 fill-current" />
        </Link>
        <p aria-live="polite" className="sr-only">{top > 0 && `${current.title} at ${current.company}, ${current.location}`}</p>
      </div>
    </>
  );
}
