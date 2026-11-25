import { Suspense } from "react";
import { ContactForm } from "@/features/contact/components/contact-form";
import { Card, Loading, PageTitle } from "@/features/jobseeker/components/ui";
import { SITE } from "@/lib/site";
import { getT } from "@/i18n/server";
import { pageMetadata } from "@/i18n/metadata";

export const generateMetadata = pageMetadata({ title: "Support" });

async function Support() {
  const tr = await getT();
  return (
    <>
      <PageTitle tone="sky" title={tr("Support")} lead={tr("Tell us what you need. We reply by email.")} />
      <div className="space-y-6">
        <ContactForm />
        <Card>
          <h2 className="font-heading text-xl font-bold">{tr("Reach us directly")}</h2>
          <ul className="mt-3 flex flex-wrap items-center gap-x-8 gap-y-1 font-medium">
            <li><a href={`mailto:${SITE.email}`} className="inline-flex min-h-11 items-center break-all text-primary hover:underline">{SITE.email}</a></li>
            {SITE.phones.map(({ label, href }) => <li key={href}><a href={href} className="inline-flex min-h-11 items-center break-all text-primary hover:underline">{tr(label)}</a></li>)}
            <li><a href={SITE.whatsapp} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center break-all text-primary hover:underline">{tr("Chat on WhatsApp")}</a></li>
            <li className="text-muted-foreground">{tr(SITE.hours)}</li>
          </ul>
        </Card>
      </div>
    </>
  );
}

export default function SupportPage() {
  return <Suspense fallback={<Loading />}><Support /></Suspense>;
}
