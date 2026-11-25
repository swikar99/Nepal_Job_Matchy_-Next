import { CtaBand, PageHero, Section } from "@/components/marketing/sections";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { FAQ_GROUPS } from "@/features/marketing/content";
import { FaqList } from "@/features/marketing/faq-list";
import { useT } from "#i18n";
import { pageMetadata } from "@/i18n/metadata";

export const generateMetadata = pageMetadata({
  alternates: { canonical: "/faq" },
  title: "FAQs",
  description: "Answers for job seekers and employers using JOB MATCHY Nepal.",
});

export default function FaqPage() {
  const tr = useT();
  return (
    <>
      <PageHero title={tr("Questions, answered")} lead={tr("How matching works, finding a job, and hiring.")} />
      <Section>
        <Tabs defaultValue={FAQ_GROUPS[0].id} className="mx-auto max-w-3xl gap-8">
          <TabsList className="justify-start group-data-horizontal/tabs:h-14 rounded-full p-1 md:group-data-horizontal/tabs:h-12">
            {FAQ_GROUPS.map(({ id, label }) => <TabsTrigger key={id} value={id} className="shrink-0 rounded-full px-2.5 text-sm min-[24rem]:px-3 min-[24rem]:text-[0.95rem] sm:px-5 sm:text-base">{tr(label)}</TabsTrigger>)}
          </TabsList>
          {FAQ_GROUPS.map(({ id, items }) => <TabsContent key={id} value={id}><FaqList items={items} /></TabsContent>)}
        </Tabs>
      </Section>
      <CtaBand title={tr("Still stuck?")} lead={tr("Our team replies Sunday to Friday, 9 AM to 6 PM.")} actions={[{ label: tr("Contact us"), href: "/contact" }]} />
    </>
  );
}
