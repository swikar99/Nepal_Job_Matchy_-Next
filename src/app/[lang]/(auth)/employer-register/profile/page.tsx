import { redirect } from "next/navigation";
import { Suspense } from "react";
import { AuthShell } from "@/features/auth/components/auth-shell";
import { EmployerSetup } from "@/features/profile/components/employer-setup";
import { SetupLoading, SetupUnavailable } from "@/features/profile/components/setup-states";
import { getIndustries } from "@/features/profile/lookups";
import { loadEmployerSetup } from "@/features/profile/queries";
import { pageMetadata } from "@/i18n/metadata";

export const generateMetadata = pageMetadata({ title: "Set up your company", robots: { index: false } });

async function Setup() {
  const [initial, industries] = await Promise.all([loadEmployerSetup(), getIndustries()]);
  if (initial === "expired") redirect("/login?next=/employer-register/profile");
  return initial ? <EmployerSetup initial={initial} industries={industries} /> : <SetupUnavailable />;
}

export default function Page() {
  return (
    <AuthShell role="employer">
      <Suspense fallback={<SetupLoading />}><Setup /></Suspense>
    </AuthShell>
  );
}
