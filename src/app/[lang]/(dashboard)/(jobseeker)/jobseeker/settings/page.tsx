import { Suspense } from "react";
import { Button } from "@/components/ui/button";
import { DeleteForm, PasswordForm, PreferenceList } from "@/features/jobseeker/components/settings-forms";
import { Card, Loading, PageTitle } from "@/features/jobseeker/components/ui";
import { loadMe, loadPreferences } from "@/features/jobseeker/queries";
import { LogOutForm } from "@/features/session/log-out-form";
import { getT } from "@/i18n/server";
import { pageMetadata } from "@/i18n/metadata";

export const generateMetadata = pageMetadata({ title: "Settings" });

async function Settings() {
  const tr = await getT();
  const [me, preferences] = await Promise.all([loadMe(), loadPreferences()]);
  return (
    <>
      <PageTitle tone="navy" title={tr("Settings")} lead={me?.email ? tr("Signed in as {0}", me.email) : undefined} />
      <div className="space-y-6">
        <Card>
          <h2 className="mb-2 font-heading text-2xl font-bold">{tr("Notifications")}</h2>
          {preferences && preferences.length > 0 ? <PreferenceList preferences={preferences} /> : <p className="text-muted-foreground">{tr("Your notification settings aren't loading right now.")}</p>}
        </Card>
        <Card>
          <h2 className="mb-5 font-heading text-2xl font-bold">{tr("Password")}</h2>
          <PasswordForm />
        </Card>
        <Card className="flex flex-wrap items-center justify-between gap-4">
          <div><h2 className="font-heading text-2xl font-bold">{tr("Log out")}</h2><p className="mt-1 text-muted-foreground">{tr("Sign out on this device.")}</p></div>
          <LogOutForm><Button type="submit" size="xl" variant="outline" className="rounded-xl">{tr("Log out")}</Button></LogOutForm>
        </Card>
        <Card className="border-destructive/30">
          <h2 className="font-heading text-2xl font-bold">{tr("Delete account")}</h2>
          <p className="mt-1 text-muted-foreground">{tr("This removes your profile and applications. It can't be undone.")}</p>
          <details><summary className="mt-3 flex min-h-11 cursor-pointer items-center font-semibold text-destructive">{tr("I want to delete my account")}</summary><DeleteForm /></details>
        </Card>
      </div>
    </>
  );
}

// The boundary belongs to the page, so moving between dashboard pages never waits.
export default function SettingsPage() {
  return <Suspense fallback={<Loading />}><Settings /></Suspense>;
}
