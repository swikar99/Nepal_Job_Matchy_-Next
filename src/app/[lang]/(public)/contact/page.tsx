import Image from "next/image";
import { PageHero, Section } from "@/components/marketing/sections";
import { ContactForm } from "@/features/contact/components/contact-form";
import { SITE } from "@/lib/site";
import { useT } from "#i18n";
import { pageMetadata } from "@/i18n/metadata";

export const generateMetadata = pageMetadata({
  alternates: { canonical: "/contact" },
  title: "Contact",
  description: "Contact JOB MATCHY Nepal for support, hiring help or partnerships.",
});

const link = "font-medium text-primary hover:underline";

export default function ContactPage() {
  const tr = useT();
  return (
    <>
      <PageHero title={tr("Talk to us")} lead={tr("Questions about finding a job, hiring or your account? Send a message and we'll help.")} />
      <Section>
        <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
          <ContactForm />
          <aside className="self-start rounded-3xl bg-primary-50 p-7 sm:p-10">
            <Image src="/images/mascot.webp" alt="" width={700} height={700} className="mb-7 w-32" />
            <dl className="space-y-5">
              <div><dt className="text-sm text-muted-foreground">{tr("Email")}</dt><dd><a href={`mailto:${SITE.email}`} className={link}>{SITE.email}</a></dd></div>
              <div>
                <dt className="text-sm text-muted-foreground">{tr("Phone")}</dt>
                {SITE.phones.map(({ label, href }) => <dd key={href}><a href={href} className={link}>{tr(label)}</a></dd>)}
              </div>
              <div><dt className="text-sm text-muted-foreground">{tr("WhatsApp")}</dt><dd><a href={SITE.whatsapp} target="_blank" rel="noopener noreferrer" className={link}>{tr("Start a chat")}</a></dd></div>
              <div><dt className="text-sm text-muted-foreground">{tr("Hours")}</dt><dd className="font-medium">{tr(SITE.hours)}</dd></div>
              <div><dt className="text-sm text-muted-foreground">{tr("Office")}</dt><dd className="font-medium">{SITE.company}<br />{tr(SITE.address)}</dd></div>
              <div><dt className="text-sm text-muted-foreground">{tr("Languages")}</dt><dd className="font-medium">{tr("English, Nepali")}</dd></div>
            </dl>
          </aside>
        </div>
      </Section>
    </>
  );
}
