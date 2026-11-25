import { Suspense } from "react";
import { PlanCards } from "@/features/billing/components/plan-cards";
import { getPlans } from "@/features/billing/queries";
import { SubscriptionList } from "@/features/employer/components/subscription-list";
import { loadSubscriptions } from "@/features/employer/queries";
import { Card, Loading, PageTitle, Unavailable } from "@/features/jobseeker/components/ui";
import { requestTime } from "@/lib/request-time";
import { getT } from "@/i18n/server";
import { pageMetadata } from "@/i18n/metadata";

export const generateMetadata = pageMetadata({ title: "Plans" });

async function Packages() {
  const tr = await getT();
  const [plans, mine] = await Promise.all([getPlans(), requestTime().then(loadSubscriptions)]);
  const active = mine?.filter((s) => s.state === "active") ?? [];
  return (
    <>
      <PageTitle tone="navy" title={tr("Plans")} lead={tr("Choose how long your job stays live and which tools you need.")} />
      {active.length > 0 && <Card className="mb-8"><h2 className="mb-4 font-heading text-2xl font-bold tracking-tight">{tr("Your active plans")}</h2><SubscriptionList subscriptions={active} /></Card>}
      {plans ? <PlanCards plans={plans} base="/employer/payment" /> : <Unavailable what={tr("Plans")} />}
    </>
  );
}

export default function PackagesPage() {
  return <Suspense fallback={<Loading />}><Packages /></Suspense>;
}
