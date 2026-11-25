import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeftIcon } from "lucide-react";
import { Loading, Unavailable } from "@/features/jobseeker/components/ui";
import { JobseekerSetup } from "@/features/profile/components/jobseeker-setup";
import { getIndustries, getProvinces } from "@/features/profile/lookups";
import { loadJobseekerSetup } from "@/features/profile/queries";
import { getT } from "@/i18n/server";
import { pageMetadata } from "@/i18n/metadata";

export const generateMetadata = pageMetadata({ title: "Edit profile" });

const STEPS = ["about", "location", "skills", "experience", "education", "languages"];

async function EditProfile({ searchParams }: PageProps<"/[lang]/jobseeker/profile/edit">) {
  const tr = await getT();
  const step = (await searchParams).step;
  const startAt = Math.max(0, STEPS.indexOf(typeof step === "string" ? step : ""));
  const [initial, provinces, industries] = await Promise.all([loadJobseekerSetup(), getProvinces(), getIndustries()]);
  if (initial === "expired") redirect("/jobseeker-login?next=/jobseeker/profile/edit");
  if (!initial) return <Unavailable what={tr("Your profile details")} />;
  return (
    <div className="rounded-[2rem] border bg-card p-5 shadow-soft sm:p-8 lg:p-10">
      <Link href="/jobseeker/profile" className="mb-5 inline-flex min-h-11 items-center sm:mb-8 lg:min-h-0 gap-1.5 text-sm font-medium text-primary hover:underline"><ArrowLeftIcon aria-hidden className="size-4" />{" "}{tr("Back to profile")}</Link>
      <div>
        <JobseekerSetup key={startAt} initial={initial} provinces={provinces} industries={industries} startAt={startAt} done={{ href: "/jobseeker/profile", action: tr("View your profile") }} />
      </div>
    </div>
  );
}

// The boundary belongs to the page, so moving between dashboard pages never waits.
export default function EditProfilePage(props: PageProps<"/[lang]/jobseeker/profile/edit">) {
  return <Suspense fallback={<Loading />}><EditProfile {...props} /></Suspense>;
}
