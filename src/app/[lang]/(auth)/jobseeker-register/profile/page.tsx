import { redirect } from "next/navigation";
import { Suspense } from "react";
import { AuthShell } from "@/features/auth/components/auth-shell";
import { JobseekerSetup } from "@/features/profile/components/jobseeker-setup";
import { SetupLoading, SetupUnavailable } from "@/features/profile/components/setup-states";
import { getIndustries, getProvinces } from "@/features/profile/lookups";
import { loadJobseekerSetup } from "@/features/profile/queries";
import { pageMetadata } from "@/i18n/metadata";

export const generateMetadata = pageMetadata({ title: "Complete your profile", robots: { index: false } });

async function Setup() {
  const [initial, provinces, industries] = await Promise.all([loadJobseekerSetup(), getProvinces(), getIndustries()]);
  if (initial === "expired") redirect("/jobseeker-login?next=/jobseeker-register/profile");
  return initial ? <JobseekerSetup initial={initial} provinces={provinces} industries={industries} /> : <SetupUnavailable />;
}

export default function Page() {
  return (
    <AuthShell role="jobseeker">
      <Suspense fallback={<SetupLoading />}><Setup /></Suspense>
    </AuthShell>
  );
}
