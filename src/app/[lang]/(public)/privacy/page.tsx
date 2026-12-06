import { pageMetadata } from "@/i18n/metadata";
import { LegalPage } from "@/features/marketing/legal-page";
import { PRIVACY_INTRO, PRIVACY_SECTIONS } from "@/features/marketing/privacy";

export const generateMetadata = pageMetadata({ alternates: { canonical: "/privacy" }, title: "Privacy policy", description: "How JOB MATCHY Nepal handles personal information." });

export default function PrivacyPage() {
  return <LegalPage title="Privacy policy" intro={PRIVACY_INTRO} sections={PRIVACY_SECTIONS} />;
}
