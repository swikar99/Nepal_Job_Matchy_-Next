import { Suspense } from "react";
import { Button } from "@/components/ui/button";
import { DeleteForm, PasswordForm } from "@/features/jobseeker/components/settings-forms";
import { Card, Loading } from "@/features/jobseeker/components/ui";
import { LogOutForm } from "@/features/session/log-out-form";
import { getT } from "@/i18n/server";
import { pageMetadata } from "@/i18n/metadata";

export const generateMetadata = pageMetadata({ title: "Security" });

async function Security() {
  const tr = await getT();
  return (
    <div className="space-y-6">
      <Card><h2 className="mb-5 font-heading text-2xl font-bold tracking-tight">{tr("Password")}</h2><PasswordForm /></Card>
      <Card className="flex flex-wrap items-center justify-between gap-4"><div><h2 className="font-heading text-2xl font-bold tracking-tight">{tr("Log out")}</h2><p className="mt-1 text-muted-foreground">{tr("Sign out on this device.")}</p></div><LogOutForm><Button type="submit" size="xl" variant="outline">{tr("Log out")}</Button></LogOutForm></Card>
      <Card className="border-destructive/30">
        <h2 className="font-heading text-2xl font-bold tracking-tight">{tr("Delete account")}</h2>
        <p className="mt-1 text-muted-foreground">{tr("This removes your company, jobs and applications. It can't be undone.")}</p>
        <details><summary className="mt-3 flex min-h-11 cursor-pointer items-center font-semibold text-destructive">{tr("I want to delete my account")}</summary><DeleteForm /></details>
      </Card>
    </div>
  );
}

export default function SecurityPage() {
  return <Suspense fallback={<Loading />}><Security /></Suspense>;
}
