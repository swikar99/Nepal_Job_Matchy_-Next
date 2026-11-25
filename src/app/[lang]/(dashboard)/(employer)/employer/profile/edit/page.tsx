import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { ArrowLeftIcon } from "lucide-react";
import { Loading, Unavailable } from "@/features/jobseeker/components/ui";
import { EmployerSetup } from "@/features/profile/components/employer-setup";
import { getIndustries } from "@/features/profile/lookups";
import { loadEmployerSetup } from "@/features/profile/queries";
import { getT } from "@/i18n/server";
import { pageMetadata } from "@/i18n/metadata";

export const generateMetadata = pageMetadata({ title: "Edit profile" });

const STEPS = ["company", "about", "contact", "documents"];

async function EditProfile({ searchParams }: PageProps<"/[lang]/employer/profile/edit">) {
  const tr = await getT();
  const step = (await searchParams).step;
  const startAt = Math.max(0, STEPS.indexOf(typeof step === "string" ? step : ""));
  const [initial, industries] = await Promise.all([loadEmployerSetup(), getIndustries()]);
  if (initial === "expired") redirect("/login?next=/employer/profile/edit");
  if (!initial) return <Unavailable what={tr("Your company details")} />;
  return (
    <div className="rounded-[2rem] border bg-card p-5 shadow-soft sm:p-8 lg:p-10">
      <Link href="/employer/profile" className="mb-5 inline-flex min-h-11 items-center sm:mb-8 lg:min-h-0 gap-1.5 text-sm font-medium text-primary hover:underline"><ArrowLeftIcon aria-hidden className="size-4" />{" "}{tr("Back to profile")}</Link>
      <EmployerSetup key={startAt} initial={initial} industries={industries} startAt={startAt} done={{ href: "/employer/profile", action: tr("View your profile") }} />
    </div>
  );
}

export default function EditProfilePage(props: PageProps<"/[lang]/employer/profile/edit">) {
  return <Suspense fallback={<Loading />}><EditProfile {...props} /></Suspense>;
}
