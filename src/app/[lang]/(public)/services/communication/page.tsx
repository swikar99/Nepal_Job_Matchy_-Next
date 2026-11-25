import { ServicePage } from "@/features/marketing/service-page";
import { getService } from "@/features/marketing/services";
import { pageMetadata } from "@/i18n/metadata";

const SLUG = "communication";
const { name, summary } = getService(SLUG);

export const generateMetadata = pageMetadata({ alternates: { canonical: "/services/communication" }, title: name, description: summary });

export default function Page() {
  return <ServicePage slug={SLUG} />;
}
