import Image from "next/image";
import { BadgeCheckIcon, BriefcaseIcon, BuildingIcon, Building2Icon, CheckIcon, HeartIcon, HouseIcon, IdCardIcon, MapPinIcon, MessageCircleIcon, MountainSnowIcon, PlayIcon, SparklesIcon, StoreIcon, XIcon } from "lucide-react";
import { Rings } from "@/components/marketing/rings";
import { cn } from "@/lib/utils";
import type { Content } from "./content";

type Art = Content["art"];
const cover = "object-cover transition-transform duration-700 ease-out group-hover:scale-105 motion-reduce:transition-none";
const Photo = ({ src, className, sizes = "(min-width: 1024px) 50vw, 80vw" }: { src: string; className?: string; sizes?: string }) => <Image src={src} alt="" fill sizes={sizes} className={cn(cover, className)} />;

function VideoArt({ art }: { art: Art }) {
  return (
    <>
      <Photo src="/images/home/teacher.webp" className="object-[50%_40%]" />
      <div className="absolute inset-0 bg-linear-to-t from-primary-900/80 to-transparent to-55%" />
      <div className="absolute inset-x-6 bottom-6 flex items-center gap-5 text-white">
        <span className="flex size-16 shrink-0 items-center justify-center rounded-full bg-accent text-primary-900 shadow-lift transition-transform duration-300 group-hover:scale-110 motion-reduce:transition-none"><PlayIcon className="size-7 translate-x-0.5 fill-current" /></span>
        <div className="flex-1">
          <p className="mb-2.5 text-lg font-semibold">{art.video}</p>
          <div className="h-1.5 overflow-hidden rounded-full bg-white/30"><div className="h-full w-2/5 rounded-full bg-accent" /></div>
        </div>
      </div>
    </>
  );
}

function ChatArt({ art }: { art: Art }) {
  return (
    <div className="absolute inset-0 flex flex-col justify-center gap-3 bg-primary p-6">
      <p className="w-fit max-w-[90%] rounded-2xl rounded-bl-md bg-white px-4 py-2.5 shadow-lg">{art.chat[0]}</p>
      <p className="ml-auto w-fit max-w-[90%] rounded-2xl rounded-br-md bg-accent px-4 py-2.5 font-medium text-primary-900 shadow-lg">{art.chat[1]}</p>
      <p className="w-fit max-w-[90%] rounded-2xl rounded-bl-md bg-white px-4 py-2.5 shadow-lg">{art.chat[2]}</p>
    </div>
  );
}

function VerifiedArt({ art }: { art: Art }) {
  return (
    <div className="absolute inset-0 flex items-center justify-center bg-matchy-sky p-6">
      <BadgeCheckIcon strokeWidth={1.25} className="absolute -right-10 -bottom-12 size-64 text-white/35" />
      <ul className="relative w-full max-w-64 space-y-3">
        {[IdCardIcon, HouseIcon, BuildingIcon].map((Icon, i) => (
          <li key={i} className="flex items-center gap-3 rounded-2xl bg-white p-3 shadow-lift">
            <span className="flex size-10 items-center justify-center rounded-xl bg-primary-100 text-primary"><Icon className="size-5" /></span>
            <span className="flex-1 font-semibold">{art.verified[i]}</span>
            <span className="flex items-center gap-1 text-sm font-semibold text-emerald-700"><CheckIcon className="size-4" strokeWidth={3} />{art.done}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

const WEEK = [
  { on: [1, 2, 3, 4, 5], tone: "bg-primary text-white" },
  { on: [0, 3, 6], tone: "bg-matchy-sky text-primary-900" },
  { on: [2], tone: "bg-primary-900 text-accent" },
];
function HoursArt({ art }: { art: Art }) {
  return (
    <div className="absolute inset-0 flex items-center justify-center bg-accent p-5 sm:p-8">
      <div className="w-full max-w-xl rounded-3xl bg-white p-5 shadow-lift sm:p-6">
        <div className="grid grid-cols-[6.5rem_repeat(7,1fr)] items-center gap-x-1.5 gap-y-3 max-sm:grid-cols-[5.5rem_repeat(7,1fr)]">
          <span />
          {art.days.map((day, i) => <span key={i} className="text-center text-sm font-semibold text-muted-foreground">{day}</span>)}
          {WEEK.map(({ on, tone }, row) => (
            <div key={row} className="contents">
              <span className="text-sm font-semibold sm:text-base">{art.hours[row]}</span>
              {art.days.map((_, i) => <span key={i} className={cn("flex aspect-square max-h-10 w-full items-center justify-center rounded-lg", on.includes(i) ? tone : "bg-primary-50")}>{on.includes(i) && <CheckIcon className="size-4" strokeWidth={3} />}</span>)}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function NowArt({ art }: { art: Art }) {
  const icons = [HeartIcon, MessageCircleIcon, BriefcaseIcon];
  return (
    <>
      <Photo src="/images/home/rider.webp" className="object-[40%_50%]" />
      <div className="absolute inset-0 bg-primary-900/65" />
      <ol className="absolute inset-0 flex items-center justify-center gap-2 px-4 text-white sm:gap-5">
        {icons.map((Icon, i) => (
          <li key={i} className="flex items-center gap-2 sm:gap-5">
            <span className="flex w-20 flex-col items-center gap-2.5 text-center sm:w-24">
              <span className={cn("flex size-16 items-center justify-center rounded-full shadow-lift sm:size-20", i === 2 ? "bg-accent text-primary-900" : "bg-white text-primary")}><Icon className={cn("size-7 sm:size-8", i === 0 && "fill-current")} /></span>
              <span className="font-semibold">{art.now[i]}</span>
            </span>
            {i < 2 && <span className="mb-8 h-1 w-5 rounded-full bg-white/60 sm:w-12" />}
          </li>
        ))}
      </ol>
    </>
  );
}

const PINS = [
  { className: "top-[30%] left-[46%]", tone: "text-accent" },
  { className: "top-[17%] left-[22%]", tone: "text-matchy-sky" },
  { className: "top-[46%] left-[64%]", tone: "text-white" },
];
function PlacesArt({ art }: { art: Art }) {
  return (
    <div className="absolute inset-0 bg-linear-to-b from-primary-500 to-primary-900">
      <svg viewBox="0 0 400 260" preserveAspectRatio="xMidYMax slice" className="absolute inset-0 size-full" fill="none">
        <path d="M0 150 60 92l38 34 58-78 46 58 40-34 62 70 46-40 50 48v110H0Z" fill="#fff" fillOpacity=".16" />
        <path d="m156 48 21 27-12 8-10-7-12 9-7-10ZM60 92l14 13-9 6-9-5-8 4Zm182-20 17 19-10 5-9-6-8 6-6-9Z" fill="#fff" fillOpacity=".7" />
        <path d="M0 196c46-34 88-34 132-6s88 22 130-6 92-28 138 4v72H0Z" fill="#56c1ff" fillOpacity=".35" />
        <path d="M0 224c60-22 112-18 166 0s142 16 234-12v48H0Z" fill="#f2c94c" fillOpacity=".85" />
      </svg>
      {PINS.map(({ className, tone }, i) => (
        <span key={i} className={cn("absolute flex items-center gap-1.5 rounded-full bg-primary-900/85 py-1.5 pr-3.5 pl-2 text-sm font-semibold whitespace-nowrap text-white shadow-lift", className)}>
          <MapPinIcon className={cn("size-5", tone)} /> {art.places[i]}
        </span>
      ))}
    </div>
  );
}

export function SwipeArt() {
  return (
    <div className="absolute inset-0 flex items-center justify-center overflow-hidden bg-matchy-yellow-200 pb-6">
      <div className="absolute h-56 w-44 translate-x-8 rotate-[10deg] overflow-hidden rounded-3xl shadow-soft"><Photo src="/images/home/driver.webp" sizes="180px" className="object-[62%_50%]" /></div>
      <div className="relative h-60 w-48 -rotate-4 overflow-hidden rounded-3xl shadow-lift transition-transform duration-500 group-hover:translate-x-3 group-hover:rotate-2 motion-reduce:transition-none"><Photo src="/images/home/restaurant.webp" sizes="200px" className="object-[25%_50%]" /></div>
      <span className="absolute bottom-5 left-1/2 flex size-14 -translate-x-[4.5rem] items-center justify-center rounded-full bg-white shadow-lift"><XIcon className="size-6" /></span>
      <span className="absolute bottom-5 left-1/2 flex size-14 translate-x-4 items-center justify-center rounded-full bg-primary text-white shadow-lift"><HeartIcon className="size-6 fill-current" /></span>
    </div>
  );
}

function CompaniesArt({ art }: { art: Art }) {
  const columns = [{ people: 3, tone: "bg-primary-100" }, { people: 2, tone: "bg-matchy-sky-200" }, { people: 1, tone: "bg-accent" }];
  const faces = ["bg-primary", "bg-matchy-sky", "bg-primary-500", "bg-accent"];
  return (
    <div className="absolute inset-0 flex flex-col justify-center gap-4 bg-primary-500 p-4 sm:px-8">
      <div className="flex items-end justify-center gap-4 text-white">
        <StoreIcon className="size-9" /><BuildingIcon className="size-12" /><Building2Icon className="size-16" />
      </div>
      <div className="grid grid-cols-3 gap-1.5 rounded-3xl bg-white p-3 shadow-lift sm:gap-4 sm:p-5">
        {columns.map(({ people, tone }, c) => (
          <div key={c}>
            <p className={cn("mb-2.5 rounded-full px-1 py-1 text-center text-xs font-semibold text-primary-900 sm:text-sm", tone)}>{art.board[c]}</p>
            <ul className="space-y-2">
              {Array.from({ length: people }, (_, i) => (
                <li key={i} className="flex items-center gap-2 rounded-xl bg-primary-50 p-1.5"><span className={cn("size-5 shrink-0 rounded-full", faces[(i + c) % 4])} /><span className="h-2 flex-1 rounded-full bg-primary-200" /></li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}

const AROUND = ["top-6 left-5 sm:left-10", "top-8 right-5 sm:right-10", "bottom-8 left-4 sm:left-8", "right-4 bottom-6 sm:right-8"];
function AiArt({ art }: { art: Art }) {
  return (
    <div className="bg-stage absolute inset-0 flex items-center justify-center">
      <span className="absolute size-72 rounded-full border border-white/15" />
      <span className="absolute size-52 rounded-full border border-dashed border-white/30 motion-safe:animate-[spin_40s_linear_infinite]" />
      <span className="relative flex size-28 items-center justify-center rounded-full bg-accent text-primary-900 shadow-float"><SparklesIcon className="size-12" /></span>
      {art.match.map((label, i) => <span key={label} className={cn("absolute flex items-center gap-1.5 rounded-full bg-white px-3.5 py-2 text-sm font-semibold text-primary shadow-lift", AROUND[i])}><CheckIcon className="size-4" strokeWidth={3} />{label}</span>)}
    </div>
  );
}

function JapanArt({ art }: { art: Art }) {
  return (
    <div className="absolute inset-0 flex items-center justify-center bg-primary-50">
      <Rings className="-bottom-24 w-[34rem] text-primary-100" />
      <div className="relative flex items-center">
        <span className="flex size-36 flex-col items-center justify-center gap-2 rounded-full border-[10px] border-[#56c1ff] bg-white font-heading text-lg font-bold sm:size-44"><span className="size-11 rounded-full bg-[#bc002d]" />{art.countries[0]}</span>
        <span className="-ml-6 flex size-36 flex-col items-center justify-center gap-2 rounded-full border-[10px] border-primary bg-white/90 font-heading text-lg font-bold sm:size-44">
          <MountainSnowIcon className="size-11 text-primary" />
          {art.countries[1]}
        </span>
      </div>
    </div>
  );
}

const ART = [VideoArt, ChatArt, VerifiedArt, HoursArt, NowArt, PlacesArt, SwipeArt, CompaniesArt, AiArt, JapanArt];

export function PointArt({ index, art }: { index: number; art: Art }) {
  const Picture = ART[index];
  return <Picture art={art} />;
}

/** Photos fanned out beside the hero text. */
export function HeroArt() {
  const card = "absolute overflow-hidden rounded-[1.75rem] shadow-float ring-1 ring-white/15";
  return (
    <div aria-hidden className="relative mx-auto h-[25rem] w-full max-w-md">
      <div className={cn(card, "top-10 left-0 h-64 w-48 -rotate-[9deg]")}><Image src="/images/home/driver.webp" alt="" fill sizes="200px" loading="eager" className="object-cover object-[62%_50%]" /></div>
      <div className={cn(card, "top-12 right-0 h-64 w-48 rotate-[9deg]")}><Image src="/images/home/teacher.webp" alt="" fill sizes="200px" loading="eager" className="object-cover object-[52%_50%]" /></div>
      <div className={cn(card, "top-0 left-1/2 h-80 w-60 -translate-x-1/2")}><Image src="/images/home/restaurant.webp" alt="" fill sizes="240px" loading="eager" className="object-cover object-[25%_50%]" /></div>
      <span className="absolute bottom-6 left-1/2 flex size-18 -translate-x-1/2 items-center justify-center rounded-full bg-accent text-primary-900 shadow-float"><HeartIcon className="size-8 fill-current" /></span>
    </div>
  );
}
