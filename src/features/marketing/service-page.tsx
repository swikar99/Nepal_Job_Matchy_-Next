import Image from "next/image";
import { CheckList, CtaBand, FeatureGrid, PageHero, Section, SectionHeading, Steps } from "@/components/marketing/sections";
import { cn } from "@/lib/utils";
import { getService } from "./services";
import { useT } from "#i18n";

export function ServicePage({ slug }: { slug: string }) {
  const tr = useT();
  const service = getService(slug);
  return (
    <>
      <PageHero title={service.title} lead={tr(service.lead)} actions={service.actions} />
      {service.groups.map((group, i) => (
        <Section key={group.title} className={cn(i % 2 === 1 && "bg-muted/60")}>
          <SectionHeading title={tr(group.title)} lead={tr(group.lead)} />
          <FeatureGrid items={group.items} />
        </Section>
      ))}
      {service.steps && (
        <Section className="bg-muted/60">
          <SectionHeading title={service.steps.title} />
          <Steps items={service.steps.items} />
        </Section>
      )}
      <Section>
        <div className="grid grid-cols-1 items-center gap-10 md:grid-cols-2 lg:gap-16">
          <div className="relative aspect-[4/3] overflow-hidden rounded-3xl bg-primary-50">
            <Image src={service.image} alt="" fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />
          </div>
          <div>
            <SectionHeading title={service.benefits.title} className="mb-6" />
            <CheckList items={service.benefits.items} className="text-lg" />
          </div>
        </div>
      </Section>
      {service.industries && (
        <Section className="bg-muted/60">
          <SectionHeading title={tr("Industries we serve")} className="mb-6" />
          <ul className="flex flex-wrap gap-3">
            {service.industries.map((name) => <li key={name} className="rounded-full border bg-background px-4 py-2 font-medium">{tr(name)}</li>)}
          </ul>
        </Section>
      )}
      <CtaBand {...service.cta} />
    </>
  );
}
