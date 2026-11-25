import { Suspense } from "react";
import { ReferralView } from "@/features/jobseeker/components/referral-view";
import { Loading } from "@/features/jobseeker/components/ui";
import { pageMetadata } from "@/i18n/metadata";

export const generateMetadata = pageMetadata({ title: "Refer friends" });

export default function ReferPage() {
  return <Suspense fallback={<Loading />}><ReferralView role="jobseeker" /></Suspense>;
}
