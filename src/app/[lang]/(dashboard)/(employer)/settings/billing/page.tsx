import Link from "next/link";
import { Suspense } from "react";
import { Button } from "@/components/ui/button";
import { SubscriptionList } from "@/features/employer/components/subscription-list";
import { loadSubscriptions } from "@/features/employer/queries";
import { Card, Empty, Loading, Unavailable } from "@/features/jobseeker/components/ui";
import { requestTime } from "@/lib/request-time";
import { getT } from "@/i18n/server";
import { pageMetadata } from "@/i18n/metadata";

export const generateMetadata = pageMetadata({ title: "Billing" });

async function Billing() {
  const tr = await getT();
  const subscriptions = await requestTime().then(loadSubscriptions);
  if (!subscriptions) return <Unavailable what={tr("Your plans")} />;
  if (subscriptions.length === 0) return <Empty title={tr("No plans yet")} text={tr("Choose a plan to start posting jobs.")} action={{ label: "See plans", href: "/employer/packages" }} />;
  return (
    <Card>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-4"><h2 className="font-heading text-2xl font-bold tracking-tight">{tr("Your plans")}</h2><Button asChild size="xl" variant="outline"><Link href="/employer/packages">{tr("Add a plan")}</Link></Button></div>
      <SubscriptionList subscriptions={subscriptions} />
    </Card>
  );
}

export default function BillingPage() {
  return <Suspense fallback={<Loading />}><Billing /></Suspense>;
}
