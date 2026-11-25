import { Suspense } from "react";
import { CheckList, CtaBand, PageHero, Section, SectionHeading } from "@/components/marketing/sections";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { PlanCards } from "@/features/billing/components/plan-cards";
import { getPlans } from "@/features/billing/queries";
import { PRICING_FAQ } from "@/features/marketing/content";
import { FaqList } from "@/features/marketing/faq-list";
import Link from "next/link";
import { useT } from "#i18n";
import { getT } from "@/i18n/server";
import { pageMetadata } from "@/i18n/metadata";

export const generateMetadata = pageMetadata({
  alternates: { canonical: "/pricing" },
  title: "Pricing",
  description: "Job posting plans for employers in Nepal, with a free first post and a pay-per-hire option.",
});

async function Plans() {
  const tr = await getT();
  const plans = await getPlans();
  if (!plans) return <p role="status" className="rounded-2xl border border-dashed p-10 text-center text-muted-foreground">{tr("Plans aren't loading right now. Refresh the page in a minute, or contact us for prices.")}</p>;
  return <PlanCards plans={plans} />;
}

export default function PricingPage() {
  const tr = useT();
  return (
    <>
      <PageHero title={tr("Start free, pay when you need more")} lead={tr("Choose a plan by how long you want your job live and which hiring tools you need.")} />
      <Section>
        <Suspense fallback={<div role="status" className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3"><span className="sr-only">{tr("Loading plans")}</span>{[1, 2, 3].map((n) => <Skeleton key={n} className="h-96 rounded-3xl" />)}</div>}>
          <Plans />
        </Suspense>
      </Section>
      <Section className="bg-primary-50">
        <div className="grid grid-cols-1 items-center gap-10 md:grid-cols-2">
          <div>
            <SectionHeading title={tr("Or pay only when you hire")} lead={tr("With the success fee model there's no package to buy up front. No successful hire, no fee.")} className="mb-7" />
            <Button asChild size="xl"><Link href="/contact">{tr("Ask about success fees")}</Link></Button>
          </div>
          <CheckList className="text-lg" items={[tr("Candidate introductions and matching support"), tr("Direct support throughout hiring"), tr("Communication and coordination with job seekers"), tr("Pay only for successful hires")]} />
        </div>
      </Section>
      <Section>
        <div className="mx-auto max-w-3xl">
          <SectionHeading title={tr("Pricing questions")} className="mb-6" />
          <FaqList items={PRICING_FAQ} />
        </div>
      </Section>
      <CtaBand title={tr("Post your first job free")} lead={tr("One job post, live for 30 days.")} actions={[{ label: tr("Post a job"), href: "/login" }, { label: tr("Contact us"), href: "/contact" }]} />
    </>
  );
}
