import Image from "next/image";
import { CtaBand, FeatureGrid, PageHero, Section, SectionHeading } from "@/components/marketing/sections";
import { TEAM, TIMELINE, VALUES } from "@/features/marketing/content";
import { SITE } from "@/lib/site";
import { useT } from "#i18n";
import { pageMetadata } from "@/i18n/metadata";

export const generateMetadata = pageMetadata({
  alternates: { canonical: "/about" },
  title: "About us",
  description: "The story, mission and team behind JOB MATCHY Nepal.",
});

export default function AboutPage() {
  const tr = useT();
  return (
    <>
      <PageHero title={tr("Where talent meets opportunity")} lead={tr("An AI-powered job platform connecting employers and job seekers across all 77 districts of Nepal, backed by expertise from JOB MATCHY Japan.")} actions={[{ label: tr("Browse jobs"), href: "/jobs" }, { label: tr("Contact us"), href: "/contact" }]}>
        <div className="relative mt-12 aspect-[16/9] overflow-hidden rounded-3xl sm:aspect-[2/1]">
          <Image src="/images/team.webp" alt={tr("The JOB MATCHY Nepal team")} fill preload sizes="(min-width: 640px) 80vw, 100vw" className="object-cover object-[50%_40%]" />
        </div>
      </PageHero>
      <Section>
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-2 lg:gap-16">
          <SectionHeading title={tr("More than a job board: a human connection")} className="mb-0" />
          <div className="space-y-4 text-lg text-muted-foreground">
            <p>{tr("JOB MATCHY Nepal connects people and opportunities beyond resumes. Job seekers and employers get to know each other through introduction videos, real-time chat and personality-focused matching.")}</p>
            <p>{tr("With verified profiles and flexible work, from full-time roles to one-day gigs, hiring becomes faster, safer and more human.")}</p>
          </div>
        </div>
        <div className="mt-14 grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="bg-stage rounded-3xl p-8 text-white sm:p-10">
            <h3 className="font-heading text-2xl font-bold">{tr("Our mission")}</h3>
            <p className="mt-3 text-primary-100">{tr("Connecting employers with the right talent and helping job seekers find meaningful work, driving growth in local businesses and communities.")}</p>
          </div>
          <div className="rounded-3xl bg-accent p-8 text-primary-900 sm:p-10">
            <h3 className="font-heading text-2xl font-bold">{tr("Our vision")}</h3>
            <p className="mt-3">{tr("A thriving job market where opportunities are open to everyone, regardless of background or gender.")}</p>
          </div>
        </div>
      </Section>
      <Section className="bg-primary-50">
        <figure className="grid grid-cols-1 items-center gap-10 md:grid-cols-[18rem_minmax(0,1fr)]">
          <Image src="/images/nanami-wakayama.webp" alt={tr("Nanami Wakayama")} width={600} height={452} className="aspect-square w-full max-w-72 rounded-3xl object-cover" />
          <div>
            <blockquote className="space-y-4">
              <p className="font-heading text-2xl leading-snug font-semibold text-balance sm:text-3xl">{tr("I believe Nepal is full of talented and motivated people who deserve more opportunities to work and grow.")}</p>
              <p className="text-lg text-muted-foreground">{tr("JOB MATCHY Nepal was created to make job searching simpler, more accessible, and more human — connecting people with opportunities based not only on their CV, but also on their personality, motivation, and potential.")}</p>
            </blockquote>
            <figcaption className="mt-6"><span className="font-semibold">{tr("Nanami Wakayama")}</span><br /><span className="text-muted-foreground">{tr("CEO, {0}", SITE.company)}</span></figcaption>
          </div>
        </figure>
      </Section>
      <Section>
        <SectionHeading title={tr("What we value")} />
        <FeatureGrid items={VALUES} className="lg:grid-cols-4" />
      </Section>
      <Section className="bg-muted/60">
        <SectionHeading title={tr("How we got here")} />
        <ol className="max-w-3xl border-l-2 border-primary-200">
          {TIMELINE.map(({ year, title, description }) => (
            <li key={title} className="relative pb-9 pl-8 last:pb-0">
              <span aria-hidden className="absolute top-1.5 -left-[9px] size-4 rounded-full border-4 border-background bg-primary" />
              <p className="text-sm font-semibold text-primary">{tr(year)}</p>
              <h3 className="font-heading text-xl font-semibold">{tr(title)}</h3>
              <p className="mt-1 text-muted-foreground">{tr(description)}</p>
            </li>
          ))}
        </ol>
      </Section>
      <Section>
        <SectionHeading title={tr("The team")} />
        <ul className="grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-3">
          {TEAM.map(({ name, role, image }) => (
            <li key={name}>
              <div className="relative aspect-[4/5] overflow-hidden rounded-3xl bg-muted shadow-soft">
                <Image src={image} alt="" fill sizes="(min-width: 768px) 33vw, 50vw" className="object-cover object-top" />
              </div>
              <h3 className="mt-4 font-heading text-lg font-semibold">{name}</h3>
              <p className="text-muted-foreground">{tr(role)}</p>
            </li>
          ))}
        </ul>
      </Section>
      <Section className="bg-muted/60">
        <SectionHeading title={tr("Who operates JOB MATCHY Nepal")} lead={tr("Career Bridge Nepal Pvt. Ltd. runs the Nepal service in cooperation with the Japanese side.")} className="mb-8" />
        <dl className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="border-t-2 border-primary pt-4"><dt className="text-muted-foreground">{tr("Nepal operations")}</dt><dd className="mt-1 font-heading text-xl font-semibold">{tr("Career Bridge Nepal Pvt. Ltd.")}</dd></div>
          <div className="border-t-2 border-primary pt-4"><dt className="text-muted-foreground">{tr("Technology partner, Japan")}</dt><dd className="mt-1 font-heading text-xl font-semibold">{tr("OUR WORKS CO., LTD. (JOB MATCHY Japan)")}</dd></div>
        </dl>
      </Section>
      <CtaBand title={tr("Find your place")} lead={tr("See who's hiring across Nepal today.")} actions={[{ label: tr("Browse jobs"), href: "/jobs" }, { label: tr("Post a job"), href: "/login" }]} />
    </>
  );
}
