import Image from "next/image";
import Link from "next/link";
import { CtaBand, PageHero, Section } from "@/components/marketing/sections";
import { SERVICES } from "@/features/marketing/services";
import { useT } from "#i18n";
import { pageMetadata } from "@/i18n/metadata";

export const generateMetadata = pageMetadata({
  alternates: { canonical: "/services" },
  title: "Services",
  description: "Job posting, AI recruitment tools, video resumes, in-app chat, outsourcing and HR consulting in Nepal.",
});

export default function ServicesPage() {
  const tr = useT();
  return (
    <>
      <PageHero title={tr("Hiring help, from first post to first day")} lead={tr("Use the platform yourself, or let our team source, screen and advise.")} actions={[{ label: tr("Post a job"), href: "/login" }, { label: tr("Talk to us"), href: "/contact" }]} />
      <Section>
        <ul className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {SERVICES.map(({ slug, name, summary, image }) => (
            <li key={slug} className="group relative overflow-hidden reveal rounded-3xl border bg-card shadow-soft transition-shadow duration-300 hover:shadow-lift has-focus-visible:ring-3 has-focus-visible:ring-ring/50">
              <div className="relative aspect-[2/1] overflow-hidden bg-primary-50">
                <Image src={image} alt="" fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover transition-transform duration-700 ease-out group-hover:scale-105 motion-reduce:transition-none" />
              </div>
              <div className="p-6 sm:p-7">
                <h2 className="font-heading text-2xl font-bold group-hover:text-primary">
                  <Link href={`/services/${slug}`} className="outline-none after:absolute after:inset-0">{tr(name)}</Link>
                </h2>
                <p className="mt-2 text-muted-foreground">{tr(summary)}</p>
              </div>
            </li>
          ))}
        </ul>
      </Section>
      <CtaBand title={tr("Not sure what you need?")} lead={tr("Tell us about the role and we'll suggest a way to fill it.")} actions={[{ label: tr("Contact us"), href: "/contact" }, { label: tr("View pricing"), href: "/pricing" }]} />
    </>
  );
}
