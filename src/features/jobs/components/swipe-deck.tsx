"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { memo, startTransition, useDeferredValue, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { HeartIcon, XIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { JobImage } from "./job-card";
import { JobPhotoCard, JobPhotoText, type PhotoJob } from "./job-photo-card";
import { useT } from "#i18n";

/** A card goes when it's dragged this far, or flicked this fast (pixels, pixels per millisecond). */
const THRESHOLD = 90;
const FLICK = 0.45;
const CARD_SIZES = "352px";
const EASE_OUT = "cubic-bezier(0.22, 0.8, 0.36, 1)";

/*
 * Dragging never re-renders React. It writes transforms straight onto the cards, which the
 * browser can move without restyling or laying out anything else. React writes the same
 * resting places, so the two agree whenever nothing is held.
 * The last two cards wait unseen, so their photos are ready.
 */
const STACK = [{ y: 0, scale: 1, opacity: 1 }, { y: 14, scale: 0.95, opacity: 1 }, { y: 26, scale: 0.9, opacity: 0 }, { y: 26, scale: 0.9, opacity: 0 }];

/** How a card looks `depth` places down, once the top card has moved `x` pixels. */
function look(depth: number, x = 0, tilt = 1) {
  if (depth === 0) return { transform: `translate3d(${x}px, 0px, 0px) rotate(${((x * tilt) / 22).toFixed(2)}deg)`, opacity: "1" };
  const forward = Math.min(1, Math.abs(x) / 240);
  const [from, to] = [STACK[depth], STACK[depth - 1]];
  const at = (key: "y" | "scale" | "opacity") => (from[key] + (to[key] - from[key]) * forward).toFixed(3);
  return { transform: `translate3d(0px, ${at("y")}px, 0px) scale(${at("scale")})`, opacity: at("opacity") };
}

const Face = memo(function Face({ job, main }: { job: PhotoJob; main: boolean }) {
  return (
    <>
      <JobImage job={job} sizes={CARD_SIZES} eager priority={main ? "high" : undefined} />
      <JobPhotoText job={job} />
    </>
  );
});

/**
 * The top card's photo, blurred and blended into the navy to fill the nearest positioned ancestor.
 * The next photo waits, loaded but hidden, so it fades in over the ones already passed.
 */
const Backdrop = memo(function Backdrop({ jobs, index, ready }: { jobs: PhotoJob[]; index: number; ready: number }) {
  const first = Math.max(0, index - 3);
  const layers = Array.from({ length: Math.max(index, ready + 1) + 1 - first }, (_, i) => first + i);
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
      <div className="absolute inset-0 opacity-(--photo,0.6)">
        {layers.map((n) => (
          <div key={n} className={cn("absolute inset-0 transition-opacity duration-700 ease-in-out will-change-[opacity] motion-reduce:transition-none", n > index && "opacity-0")}>
            {/* Blurred small and scaled up, which looks the same and is far less work for phones. */}
            <div className="absolute -top-[5%] -left-[5%] h-[11%] w-[11%] origin-top-left scale-[10] blur-[4px] brightness-85 saturate-150 will-change-transform">
              {/* Same size as the card, so both share one download. */}
              <JobImage job={jobs[n % jobs.length]} sizes={CARD_SIZES} eager />
            </div>
          </div>
        ))}
      </div>
      {/* Darkest behind the words. */}
      <div className="absolute inset-0 bg-linear-to-b from-primary-900/55 via-primary-900/40 to-transparent" />
    </div>
  );
});

/** Where the cards beside the deck sit, from the middle outwards. The first and last are out of sight. */
const SIDES = [
  { x: "0rem", y: "0rem", turn: 0, scale: 0.8, className: "invisible opacity-0" },
  { x: "var(--card) * 0.845 + 7.5rem", y: "var(--card) * 0.06", turn: 8, scale: 1, className: "opacity-80 hover:z-10 hover:opacity-100 focus-within:opacity-100" },
  { x: "var(--card) * 1.565 + 7.5rem", y: "var(--card) * 0.28", turn: 15, scale: 1, className: "invisible opacity-0 min-[90rem]:visible min-[90rem]:opacity-80 min-[90rem]:hover:z-10 min-[90rem]:hover:opacity-100 min-[90rem]:focus-within:opacity-100" },
  { x: "var(--card) * 2.1 + 7.5rem", y: "var(--card) * 0.6", turn: 22, scale: 0.9, className: "invisible opacity-0" },
];

const SideFace = memo(function SideFace({ job }: { job: PhotoJob }) {
  return <JobPhotoCard job={job} sizes="240px" prefetch={false} className="aspect-[3/4] shadow-2xl ring-1 ring-white/10 transition-[translate] duration-300 ease-out hover:-translate-y-2 motion-reduce:transition-none motion-reduce:hover:translate-y-0" />;
});

/** On wide screens: skipped jobs on the left, the next ones on the right. Each swipe moves them all along. */
const SideCards = memo(function SideCards({ jobs, top, ready }: { jobs: PhotoJob[]; top: number; ready: number }) {
  const far = SIDES.length - 1;
  const last = Math.max(top + far - 1, Math.min(ready, top) + far);
  return (
    <div className="absolute inset-0 hidden xl:block">
      {Array.from({ length: last - (top - far) + 1 }, (_, i) => top - far + i).map((n) => {
        const slot = n - top;
        const side = slot < 0 ? -1 : 1;
        const { x, y, turn, scale, className } = SIDES[Math.abs(slot)];
        return (
          <div
            key={n}
            className={cn("absolute top-[calc(50%-var(--card)*0.46)] left-[calc(50%-var(--card)*0.345)] w-[calc(var(--card)*0.69)] transition-[transform,opacity,visibility] duration-[560ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none", className)}
            style={{ transform: `translate3d(calc((${x}) * ${side}), calc(${y}), 0) rotate(${turn * side}deg) scale(${scale})` }}
          >
            <div className="fan-out" style={{ "--i": Math.abs(slot), "--from": `${side * -8}rem` } as React.CSSProperties}>
              <SideFace job={jobs[((n % jobs.length) + jobs.length) % jobs.length]} />
            </div>
          </div>
        );
      })}
    </div>
  );
});

/** Real listings you can swipe: left skips, right opens the job. The backdrop follows the top card. */
export function SwipeDeck({ jobs }: { jobs: PhotoJob[] }) {
  const tr = useT();
  const router = useRouter();
  const [top, setTop] = useState(0);
  // Follows `top` once the cards have stopped moving. New photos are only added then.
  const [calm, setCalm] = useState(0);
  // The cards beside the deck and the background follow a frame behind, so the swipe itself is never held up.
  const follow = useDeferredValue(top);
  const deck = useRef<HTMLDivElement>(null);
  const grab = useRef<{ from: number; x: number; tilt: number; trail: { x: number; t: number }[] } | null>(null);
  const frame = useRef(0);
  const later = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => {
    cancelAnimationFrame(frame.current);
    clearTimeout(later.current);
  }, []);

  const current = jobs[top % jobs.length];
  const depth = Math.min(STACK.length, jobs.length);
  // The last two to leave stay until they're out of sight.
  const first = Math.max(0, top - 2);
  const last = Math.max(top + Math.min(2, depth), calm + depth);
  const shown = Array.from({ length: last - first }, (_, i) => first + i);
  const here = `/jobs/${current.slug}`;

  useEffect(() => {
    const timer = setTimeout(() => startTransition(() => setCalm(top)), top === calm ? 0 : 520);
    return () => clearTimeout(timer);
  }, [top, calm]);

  // Gets the job ready once someone stops on it, not for every card they pass.
  useEffect(() => {
    const timer = setTimeout(() => router.prefetch(here), 700);
    return () => clearTimeout(timer);
  }, [router, here]);

  const cardAt = (at: number) => deck.current?.querySelector<HTMLElement>(`[data-depth="${at}"]`) ?? null;
  function place(x: number, tilt = 1) {
    for (let at = 0; at < depth; at++) {
      const card = cardAt(at);
      if (card) Object.assign(card.style, look(at, x, tilt));
    }
    const [view, pass] = cardAt(0)?.querySelectorAll<HTMLElement>("[data-tag]") ?? [];
    if (view) view.style.opacity = String(Math.max(0, Math.min(1, (x - 20) / 60)));
    if (pass) pass.style.opacity = String(Math.max(0, Math.min(1, (-x - 20) / 60)));
  }
  function settle() {
    cancelAnimationFrame(frame.current);
    grab.current = null;
    deck.current?.removeAttribute("data-dragging");
    place(0);
  }

  /** Sends the top card off to one side, carrying on at the speed it was moving. */
  function flyOff(side: -1 | 1, speed: number) {
    const card = cardAt(0);
    if (!card || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return null;
    const now = getComputedStyle(card).transform;
    const x = now === "none" ? 0 : new DOMMatrix(now).m41;
    const tilt = grab.current?.tilt ?? 1;
    const distance = card.offsetWidth * 1.15 + Math.min(window.innerWidth * 0.3, 260);
    const duration = Math.min(460, Math.max(240, (Math.abs(side * distance - x) / Math.max(speed, 1)) * 1.4));
    return card.animate(
      [
        { transform: now === "none" ? "translate3d(0, 0, 0)" : now, opacity: 1 },
        { opacity: 1, offset: 0.45 },
        { transform: `translate3d(${side * distance}px, 0, 0) rotate(${side * tilt * 18}deg)`, opacity: 0 },
      ],
      { duration, easing: EASE_OUT, fill: "forwards" },
    );
  }

  function skip(speed = 1.4) {
    if (jobs.length < 2) return settle();
    flyOff(-1, speed);
    // The next card is live straight away, and eases up from where the drag had brought it.
    deck.current?.removeAttribute("data-dragging");
    flushSync(() => setTop((n) => n + 1));
    settle();
  }

  function open(speed: number) {
    const flight = flyOff(1, speed);
    grab.current = null;
    router.push(here);
    // If this page is shown again, the card is back in place.
    later.current = setTimeout(() => { flight?.cancel(); settle(); }, 1200);
  }

  function release(e: React.PointerEvent) {
    const held = grab.current;
    if (!held) return;
    cancelAnimationFrame(frame.current);
    const [a, b] = [held.trail[0], held.trail.at(-1)];
    const speed = a && b && b.t > a.t && e.timeStamp - b.t < 60 ? (b.x - a.x) / (b.t - a.t) : 0;
    const left = held.x < -THRESHOLD ? speed < FLICK : held.x < -16 && speed < -FLICK;
    const right = held.x > THRESHOLD ? speed > -FLICK : held.x > 16 && speed > FLICK;
    if (right) return open(Math.abs(speed));
    if (left) return skip(Math.abs(speed));
    settle();
  }

  const round = "flex items-center justify-center rounded-full shadow-xl transition-transform duration-200 ease-out outline-none hover:scale-105 active:scale-95 focus-visible:ring-4 focus-visible:ring-white/60 motion-reduce:transition-none";
  const label = "absolute top-5 rounded-xl px-4 py-1.5 font-heading text-lg font-bold";

  return (
    <>
      <Backdrop jobs={jobs} index={follow} ready={calm} />
      <div className="relative">
      {jobs.length >= SIDES.length * 2 + 1 && <SideCards jobs={jobs} top={follow} ready={calm} />}
      <div
        role="group"
        aria-label={tr("Swipe through open jobs")}
        className="rise relative z-10 grid grid-cols-2 items-center justify-center justify-items-center gap-x-5 gap-y-4 [--i:4] sm:grid-cols-[auto_auto_auto] sm:gap-x-8"
      >
        <div ref={deck} className="group/deck relative col-span-2 aspect-[3/4] w-(--card,16rem) sm:order-2 sm:col-span-1">
          {shown.map((n) => {
            const job = jobs[n % jobs.length];
            const at = n - top;
            const isTop = at === 0;
            return (
              <div
                key={n}
                aria-hidden={!isTop}
                data-depth={at}
                className={cn(
                  "@container absolute inset-0 overflow-hidden rounded-[1.75rem] bg-primary-800 shadow-2xl ring-1 ring-white/15 will-change-transform select-none",
                  isTop && "cursor-grab touch-pan-y active:cursor-grabbing",
                  at >= 0 && "transition-[transform,opacity] duration-[420ms] ease-[cubic-bezier(0.22,1.12,0.36,1)] group-data-dragging/deck:transition-none motion-reduce:transition-none",
                )}
                // Gone cards are carried off by their own animation.
                style={{ zIndex: 10 - at, ...(at < 0 ? { opacity: 0, pointerEvents: "none" } : look(at)) }}
                {...(isTop && {
                  onPointerDown: (e: React.PointerEvent<HTMLDivElement>) => {
                    if (e.button !== 0 || grab.current) return;
                    clearTimeout(later.current);
                    // Catch it mid-movement rather than jumping.
                    const now = getComputedStyle(e.currentTarget).transform;
                    const x = now === "none" ? 0 : new DOMMatrix(now).m41;
                    for (const animation of e.currentTarget.getAnimations()) if (!(animation instanceof CSSTransition)) animation.cancel();
                    const box = e.currentTarget.getBoundingClientRect();
                    const tilt = e.clientY > box.top + box.height / 2 ? -1 : 1;
                    deck.current?.setAttribute("data-dragging", "");
                    if (x) place(x, tilt);
                    grab.current = { from: e.clientX - x, x, tilt, trail: [] };
                    e.currentTarget.setPointerCapture(e.pointerId);
                  },
                  onPointerMove: (e: React.PointerEvent<HTMLDivElement>) => {
                    const held = grab.current;
                    if (!held) return;
                    held.x = e.clientX - held.from;
                    const t = e.timeStamp;
                    held.trail = [...held.trail.filter((p) => t - p.t < 90), { x: e.clientX, t }];
                    cancelAnimationFrame(frame.current);
                    frame.current = requestAnimationFrame(() => place(held.x, held.tilt));
                  },
                  onPointerUp: release,
                  onPointerCancel: settle,
                })}
              >
                <Face job={job} main={n === 0} />
                {isTop && (
                  <>
                    <span data-tag aria-hidden className={cn(label, "left-5 -rotate-12 bg-accent text-accent-foreground opacity-0")}>{tr("View job")}</span>
                    <span data-tag aria-hidden className={cn(label, "right-5 rotate-12 bg-white text-foreground opacity-0")}>{tr("Skip")}</span>
                  </>
                )}
              </div>
            );
          })}
        </div>
        <button
          type="button"
          onClick={() => skip()}
          disabled={jobs.length < 2}
          aria-label={tr("Skip {0}", current.title)}
          className={cn(round, "size-14 justify-self-end sm:size-16 border border-white/25 bg-white/10 text-white backdrop-blur-md sm:order-1")}
        >
          <XIcon className="size-7" />
        </button>
        <Link
          href={here}
          prefetch={false}
          aria-label={tr("View {0} at {1}", current.title, current.company)}
          className={cn(round, "size-14 justify-self-start sm:size-16 bg-accent text-accent-foreground sm:order-3")}
        >
          <HeartIcon className="size-7 fill-current" />
        </Link>
        <p aria-live="polite" className="sr-only">{top > 0 && `${current.title} at ${current.company}, ${current.location}`}</p>
      </div>
      </div>
    </>
  );
}
