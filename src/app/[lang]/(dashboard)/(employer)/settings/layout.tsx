import { Suspense } from "react";
import { SettingsTabs } from "@/features/employer/components/settings-tabs";
import { PageTitle } from "@/features/jobseeker/components/ui";
import { useT } from "#i18n";

export default function SettingsLayout({ children }: { children: React.ReactNode }) {
  const tr = useT();
  return (
    <>
      <PageTitle title={tr("Settings")} />
      <Suspense fallback={<div className="mb-6 h-11" />}><SettingsTabs /></Suspense>
      {children}
    </>
  );
}
