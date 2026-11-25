import Link from "next/link";
import { Suspense } from "react";
import { Button } from "@/components/ui/button";
import { FonepayPanel } from "@/features/billing/components/fonepay-panel";
import { getPlans } from "@/features/billing/queries";
import { Card, Empty, Loading, PageTitle, Unavailable } from "@/features/jobseeker/components/ui";
import { SITE } from "@/lib/site";
import { getT } from "@/i18n/server";
import { pageMetadata } from "@/i18n/metadata";

export const generateMetadata = pageMetadata({ title: "Payment" });

async function Payment({ searchParams }: PageProps<"/[lang]/employer/payment">) {
  const tr = await getT();
  const { plan: planId, tier: tierId } = await searchParams;
  const plans = await getPlans();
  if (!plans) return <Unavailable what={tr("Plans")} />;
  const plan = plans.find((p) => String(p.id) === planId);
  const tier = plan?.tiers.find((t) => String(t.id) === tierId) ?? plan?.tiers[0];
  if (!plan || !tier) return <Empty title={tr("Choose a plan")} text={tr("Pick a plan to see what it costs.")} action={{ label: "See plans", href: "/employer/packages" }} />;
  const price = tier.price === 0 ? tr("Free") : tr("NPR {0}", tier.price.toLocaleString("en-IN"));
  const note = tr("I'd like the {0} plan for {1} days ({2}) on JOB MATCHY Nepal.", plan.name, tier.days, price);
  return (
    <>
      <PageTitle tone="navy" title={tr("Activate {0}", plan.name)} />
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_18rem] 2xl:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="min-w-0 space-y-6">
        {tier.price > 0 && <Card><FonepayPanel key={tier.id} planId={plan.id} tierId={tier.id} planName={plan.name} price={price} /></Card>}
        <Card>
          <h2 className="font-heading text-xl font-bold">{tr("Pay another way")}</h2>
          <p className="mt-2 max-w-xl leading-relaxed text-muted-foreground">{tr("For a bank transfer or an invoice, send us a message and our team will set up your plan.")}</p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <Button asChild size="xl" variant="outline"><a href={`${SITE.whatsapp}${SITE.whatsapp.includes("?") ? "&" : "?"}text=${encodeURIComponent(note)}`} target="_blank" rel="noopener noreferrer">{tr("Message us on WhatsApp")}</a></Button>
            <Button asChild size="xl" variant="outline"><a href={`mailto:${SITE.email}?subject=${encodeURIComponent(`${plan.name} plan`)}&body=${encodeURIComponent(note)}`}>{tr("Email us")}</a></Button>
          </div>
        </Card>
        </div>
        <Card>
          <h2 className="font-heading text-xl font-bold">{tr("Summary")}</h2>
          <dl className="mt-4 divide-y">
            {[[tr("Plan"), plan.name], [tr("Job posts"), String(tier.maxJobs)], [tr("Live for"), tr("{0} days", tier.days)], [tr("Total"), price]].map(([label, value]) => <div key={label} className="flex justify-between gap-4 py-3"><dt className="text-muted-foreground">{tr(label)}</dt><dd className="min-w-0 text-right font-semibold">{value}</dd></div>)}
          </dl>
          <Link href="/employer/packages" className="mt-3 inline-flex min-h-11 items-center font-semibold text-primary hover:underline">{tr("Change plan")}</Link>
        </Card>
      </div>
    </>
  );
}

export default function PaymentPage(props: PageProps<"/[lang]/employer/payment">) {
  return <Suspense fallback={<Loading />}><Payment {...props} /></Suspense>;
}
