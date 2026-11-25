import { CtaBand, PageHero, Section } from "@/components/marketing/sections";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { HeroArt, PointArt } from "./art";
import type { Lang } from "@/i18n/config";
import { CONTENT } from "./content";

/** Wide and narrow cards, alternating down the page. */
const WIDE = [0, 3, 4, 7, 8];

export function UniquePoints({ lang }: { lang: Lang }) {
  const c = CONTENT[lang];
  return (
    <>
      <PageHero
        title={c.hero.title}
        lead={c.hero.lead}
        actions={[{ label: c.hero.find, href: "/jobs" }, { label: c.hero.hire, href: "/login" }]}
        aside={<HeroArt />}
      />
      <Section className="pb-0! sm:pb-0!">
        <dl className="grid grid-cols-1 overflow-hidden rounded-3xl shadow-soft sm:grid-cols-3">
          {c.facts.map(({ value, label }, i) => (
            <div key={label} className={cn("flex flex-col-reverse p-7 text-center sm:p-9", ["bg-primary-500 text-white", "bg-matchy-sky text-primary-900", "bg-accent text-primary-900"][i])}>
              <dt className="mt-1 text-lg font-medium">{label}</dt>
              <dd className="font-heading text-6xl font-bold tracking-tight tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>
      </Section>
      <Section>
        <ol className="grid grid-cols-1 gap-5 lg:grid-cols-5">
          {c.points.map(({ title, description, beta }, i) => (
            <li key={title} className={cn("reveal group flex flex-col overflow-hidden rounded-[2rem] border bg-card shadow-soft transition-shadow duration-300 hover:shadow-lift", WIDE.includes(i) ? "lg:col-span-3" : "lg:col-span-2")}>
              <div aria-hidden className="relative isolate h-80 overflow-hidden"><PointArt index={i} art={c.art} /></div>
              <div className="flex gap-4 p-6 sm:gap-5 sm:p-8">
                <span aria-hidden className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-accent font-heading text-xl font-bold text-primary-900 tabular-nums">{c.numbers[i]}</span>
                <div>
                  <h2 className="flex flex-wrap items-center gap-2.5 font-heading text-2xl leading-tight font-bold tracking-tight">{title}{beta && <Badge variant="secondary">{c.beta}</Badge>}</h2>
                  <p className="mt-2 text-lg leading-relaxed text-muted-foreground">{description}</p>
                </div>
              </div>
            </li>
          ))}
        </ol>
      </Section>
      <CtaBand title={c.cta.title} lead={c.cta.lead} actions={[{ label: c.cta.find, href: "/jobs" }, { label: c.cta.post, href: "/login" }]} />
    </>
  );
}
