import { Suspense } from "react";
import { PreferenceList } from "@/features/jobseeker/components/settings-forms";
import { Card, Loading } from "@/features/jobseeker/components/ui";
import { loadPreferences } from "@/features/jobseeker/queries";
import { getT } from "@/i18n/server";
import { pageMetadata } from "@/i18n/metadata";

export const generateMetadata = pageMetadata({ title: "Notifications" });

async function Notifications() {
  const tr = await getT();
  const preferences = await loadPreferences("employer");
  return <Card><h2 className="mb-2 font-heading text-2xl font-bold tracking-tight">{tr("Notifications")}</h2>{preferences && preferences.length > 0 ? <PreferenceList preferences={preferences} /> : <p className="text-muted-foreground">{tr("Your notification settings aren't loading right now.")}</p>}</Card>;
}

export default function NotificationsPage() {
  return <Suspense fallback={<Loading />}><Notifications /></Suspense>;
}
