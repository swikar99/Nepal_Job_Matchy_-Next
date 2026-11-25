import { Suspense } from "react";
import { SiteHeader } from "@/components/layout/site-header";
import { AuthShell } from "@/features/auth/components/auth-shell";
import { SetPasswordForm } from "@/features/auth/components/set-password-form";
import { peekSession } from "@/lib/auth/session";
import { HOME } from "@/lib/auth/tokens";
import { pageMetadata } from "@/i18n/metadata";

export const generateMetadata = pageMetadata({ title: "Set a password" });

async function Form() {
  return <SetPasswordForm home={HOME[(await peekSession()) ?? "jobseeker"]} />;
}

export default function SetPasswordPage() {
  return (
    <>
      <SiteHeader />
      <AuthShell role="jobseeker"><Suspense><Form /></Suspense></AuthShell>
    </>
  );
}
