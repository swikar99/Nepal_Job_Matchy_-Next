import Image from "next/image";
import Link from "next/link";
import {
  ArrowRightIcon, BadgeCheckIcon, CalendarCheckIcon, CheckIcon, HeartIcon, MapPinIcon,
  SparklesIcon, VideoIcon, XIcon, type LucideIcon,
} from "lucide-react";
import { Container } from "@/components/layout/container";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { SITE } from "@/lib/site";
import { STEPS } from "../content";
import { SERVICES } from "../services";
import { Heading } from "./heading";
import { useT } from "#i18n";

/** A photo filling its parent. */
function Photo({ src, className, sizes = "(min-width: 1024px) 27vw, 80vw" }: { src: string; className?: string; sizes?: string }) {
  return <Image src={src} alt="" fill sizes={sizes} className={cn("object-cover transition-transform duration-700 ease-out group-hover:scale-105 motion-reduce:transition-none", className)} />;
}

/** One photo per step, with a small piece of the product over it. */
function StepVisual({ index }: { index: number }) {
  const tr = useT();
  return [
  <div key="profile" className="absolute inset-0">
    <Photo src="/images/home/driver.webp" className="object-[62%_50%]" />
    <div className="absolute inset-x-5 bottom-5 rounded-2xl bg-white p-4 shadow-lift">
      <div className="flex flex-wrap gap-2 text-sm font-medium text-primary">
        {["Driving", "English", "Weekends"].map((skill) => <span key={skill} className="rounded-full bg-primary-50 px-3 py-1">{tr(skill)}</span>)}
      </div>
      <p className="mt-3 flex items-center gap-2 text-sm font-semibold text-primary"><CheckIcon className="size-4" /> {tr("Profile ready")}</p>
    </div>
  </div>,
  <div key="swipe" className="absolute inset-0 flex items-center justify-center bg-accent pb-8">
    <div className="absolute aspect-[4/5] h-[62%] translate-x-6 rotate-[9deg] overflow-hidden rounded-3xl opacity-70 shadow-soft"><Photo src="/images/home/restaurant.webp" sizes="192px" className="object-[25%_50%]" /></div>
    <div className="relative aspect-[4/5] h-[68%] -rotate-3 overflow-hidden rounded-3xl shadow-lift"><Photo src="/images/home/rider.webp" sizes="208px" className="object-[45%_50%]" /></div>
    <span className="absolute bottom-5 left-1/2 flex size-14 -translate-x-[4.5rem] items-center justify-center rounded-full bg-white text-foreground shadow-lift"><XIcon className="size-6" /></span>
    <span className="absolute bottom-5 left-1/2 flex size-14 translate-x-4 items-center justify-center rounded-full bg-primary text-white shadow-lift"><HeartIcon className="size-6 fill-current" /></span>
  </div>,
  <div key="chat" className="absolute inset-0">
    <Photo src="/images/home/teacher.webp" className="object-[52%_50%]" />
    <div className="absolute inset-0 bg-linear-to-t from-primary-900/85 to-primary-900/0 to-80%" />
    <div className="absolute inset-x-5 bottom-5 space-y-2.5 text-[0.95rem]">
      <p className="w-fit rounded-2xl rounded-bl-md bg-white px-4 py-2 text-foreground shadow-lg">{tr("Can you start on Sunday?")}</p>
      <p className="ml-auto w-fit rounded-2xl rounded-br-md bg-accent px-4 py-2 font-medium text-primary-900 shadow-lg">{tr("Yes, I can. What time?")}</p>
      <p className="w-fit rounded-2xl rounded-bl-md bg-white px-4 py-2 text-foreground shadow-lg">{tr("9 AM. See you then!")}</p>
    </div>
  </div>,
][index];
}

export function HowItWorks() {
  const tr = useT();
  return (
    <section className="py-[clamp(2.5rem,4.5vw,6rem)]">
      <Container>
        <Heading title={tr("From hello to hired in three steps")} />
        <ol className="mt-6 grid grid-cols-1 gap-8 sm:mt-8 md:grid-cols-3 md:gap-4 lg:gap-5">
          {STEPS.map(({ title, description }, i) => (
            <li key={title} className="reveal group" style={{ "--i": i } as React.CSSProperties}>
              <div aria-hidden className="relative h-[clamp(14rem,72vw,19rem)] overflow-hidden rounded-3xl shadow-soft md:h-[clamp(17rem,21vw,26rem)]"><StepVisual index={i} /></div>
              <h3 className="mt-4 font-heading text-xl font-bold tracking-tight"><span className="text-primary-500">{i + 1}.</span> {tr(title)}</h3>
              <p className="mt-1.5 text-base text-muted-foreground">{tr(description)}</p>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  );
}

const tile = "reveal relative flex flex-col overflow-hidden rounded-3xl p-5 sm:p-6";
const tileTitle = "font-heading text-xl leading-tight font-bold tracking-tight text-balance sm:text-2xl";

function PhotoTile({ src, icon: Icon, title, text, wide, position, children }: {
  src: string;
  icon: LucideIcon;
  title: string;
  text?: string;
  wide?: boolean;
  position?: string;
  children?: React.ReactNode;
}) {
  const tr = useT();
  return (
    <div className={cn(tile, "group isolate min-h-[clamp(11rem,50vw,15rem)] sm:min-h-0 bg-primary-900 text-white", wide && "sm:col-span-2")}>
      <div className="absolute inset-0 -z-10">
        <Photo src={src} className={position} sizes={wide ? "(min-width: 1024px) 40vw, 80vw" : "(min-width: 1024px) 40vw, 60vw"} />
        {/* Keeps the words readable over any photo. */}
        <div className="absolute inset-0 bg-linear-to-t from-primary-900 from-5% via-primary-900/70 via-40% to-transparent to-75%" />
      </div>
      <span aria-hidden className="flex size-11 items-center justify-center rounded-2xl bg-accent text-primary-900"><Icon className="size-6" /></span>
      <h3 className={cn(tileTitle, "mt-auto pt-8")}>{tr(title)}</h3>
      {text && <p className="mt-1.5 text-base text-white/90">{tr(text)}</p>}
      {children}
    </div>
  );
}

export function Features() {
  const tr = useT();
  return (
    <section className="py-[clamp(2.5rem,4.5vw,6rem)]">
      <Container>
        <Heading title={tr("Built around people, not paperwork")} lead={tr("Everything you need to get to know each other before day one.")} />
        <div className="mt-6 grid grid-cols-1 sm:auto-rows-[minmax(clamp(13rem,14.5vw,19rem),auto)] gap-4 sm:mt-8 sm:grid-cols-2 lg:grid-cols-4">
          <div className={cn(tile, "bg-matchy-sky-100 sm:col-span-2 lg:row-span-2")}>
            <h3 className={tileTitle}>{tr("Your job search, in your pocket")}</h3>
            <p className="mt-2 max-w-sm text-base text-foreground/75">{tr("Browse, swipe and chat from your phone.")}</p>
            <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <Button asChild size="xl"><a href={SITE.playStore} target="_blank" rel="noopener noreferrer">{tr("Google Play")}</a></Button>
              <Button asChild size="xl" variant="outline"><a href={SITE.appStore} target="_blank" rel="noopener noreferrer">{tr("App Store")}</a></Button>
            </div>
            <Image src="/images/app-hand.webp" alt={tr("The JOB MATCHY Nepal app on a phone")} width={900} height={800} className="mt-auto -mb-8 w-full max-w-72 self-center pt-6 sm:max-w-sm" />
          </div>
          <PhotoTile src="/images/home/laptop.webp" icon={SparklesIcon} title={tr("AI finds the jobs that fit you")} position="object-[50%_35%]" wide>
            <ul className="mt-4 flex flex-wrap gap-2">
              {[tr("Skills"), tr("Location"), tr("Preferences"), tr("Personality")].map((item) => (
                <li key={item} className="flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-sm font-semibold text-primary"><CheckIcon aria-hidden className="size-4" />{item}</li>
              ))}
            </ul>
          </PhotoTile>
          <PhotoTile src="/images/service-video.webp" icon={VideoIcon} title={tr("Say it on video")} text={tr("Introduce yourself beyond the page.")} position="object-[58%_50%]" />
          <PhotoTile src="/images/home/shop.webp" icon={BadgeCheckIcon} title={tr("Verified profiles")} text={tr("Know who you're talking to.")} position="object-[88%_50%]" />
          <PhotoTile src="/images/home/restaurant.webp" icon={CalendarCheckIcon} title={tr("Full-time, part-time or just today")} text={tr("Choose short hours, full shifts or one-day jobs.")} position="object-[50%_20%]" wide />
          <PhotoTile src="/images/home/builder.webp" icon={MapPinIcon} title={tr("All 77 districts of Nepal")} text={tr("Search nearby, or look further away.")} position="object-[30%_15%]" wide />
        </div>
      </Container>
    </section>
  );
}

export function Employers() {
  const tr = useT();
  return (
    <section className="p-2 sm:p-3">
      <div className="relative isolate overflow-hidden rounded-[2rem] bg-primary-900 py-[clamp(2.5rem,4vw,5rem)] text-white lg:rounded-[2.5rem]">
        <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(50rem_34rem_at_0%_100%,var(--color-primary-700),transparent_70%)]" />
        <Container inset className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] lg:gap-16">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <Heading title={tr("Hiring? Meet people, not piles of CVs")} lead={tr("Post a job, see the best matches first and start a conversation.")} />
            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <Button asChild size="xl" variant="accent"><Link href="/employer-register">{tr("Post a job free")}</Link></Button>
              <Button asChild size="xl" variant="outline" className="border-white/30 bg-transparent text-white hover:bg-white/10 hover:text-white"><Link href="/pricing">{tr("See pricing")}</Link></Button>
            </div>
          </div>
          <ul>
            {SERVICES.map(({ slug, name, summary }) => (
              <li key={slug} className="reveal border-t border-white/15 last:border-b">
                <Link href={`/services/${slug}`} className="group flex items-start gap-4 py-4 sm:gap-6 sm:py-5 outline-none focus-visible:ring-3 focus-visible:ring-white/50">
                  <span className="min-w-0 flex-1">
                    <span className="font-heading text-lg font-bold transition-colors group-hover:text-accent sm:text-xl">{tr(name)}</span>
                    <span className="mt-1 block text-base text-primary-100">{tr(summary)}</span>
                  </span>
                  <ArrowRightIcon aria-hidden className="mt-1 size-5 shrink-0 text-accent transition-transform group-hover:translate-x-2 motion-reduce:transition-none" />
                </Link>
              </li>
            ))}
          </ul>
        </Container>
      </div>
    </section>
  );
}

export function Closing() {
  const tr = useT();
  return (
    <section className="p-2 pb-2 sm:p-3 sm:pb-3">
      <div className="overflow-hidden rounded-[2rem] bg-accent text-accent-foreground lg:rounded-[2.5rem]">
        <Container inset className="grid grid-cols-1 items-end gap-6 pt-[clamp(2.5rem,4vw,5rem)] md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
          <div className="reveal pb-4 md:pb-[clamp(2.5rem,4vw,5rem)]">
            <h2 className="font-heading text-[2rem] leading-[1.05] font-bold tracking-[-0.03em] text-balance sm:text-5xl lg:text-[3.25rem]">{tr("Your next match is waiting")}</h2>
            <p className="mt-4 max-w-md text-base sm:text-lg">{tr("Make a profile in minutes. No CV needed.")}</p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <Button asChild size="xl"><Link href="/jobseeker-register">{tr("Create your profile")}</Link></Button>
              <Button asChild size="xl" variant="outline" className="border-primary/30 bg-transparent hover:bg-white/30"><Link href="/jobs">{tr("Browse jobs")}</Link></Button>
            </div>
          </div>
          <Image src="/images/mascot.webp" alt="" width={700} height={700} className="mx-auto -mb-3 w-44 md:w-full md:max-w-72 2xl:max-w-88" />
        </Container>
      </div>
    </section>
  );
}
