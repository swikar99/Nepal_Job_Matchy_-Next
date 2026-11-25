import type { Metadata } from "next";
import { LegalPage } from "@/features/marketing/legal-page";
import { TERMS_INTRO, TERMS_SECTIONS } from "@/features/marketing/terms";

export const metadata: Metadata = { title: "Employer terms", description: "Employer terms and conditions for JOB MATCHY Nepal." };

export default function TermsPage() {
  return <LegalPage title="Employer terms and conditions of use" intro={TERMS_INTRO} sections={TERMS_SECTIONS} />;
}
