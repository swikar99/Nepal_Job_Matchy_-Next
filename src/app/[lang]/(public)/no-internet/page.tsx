import { Container } from "@/components/layout/container";
import { JobsMessage } from "@/features/jobs/components/jobs-message";
import { useT } from "#i18n";
import { pageMetadata } from "@/i18n/metadata";

export const generateMetadata = pageMetadata({ title: "You're offline", robots: { index: false } });

export default function NoInternetPage() {
  const tr = useT();
  return (
    <Container className="py-16">
      <JobsMessage as="h1" title={tr("You're offline")} text={tr("Check your Wi-Fi or mobile data, then try again.")} action={{ label: "Try again", href: "/" }} />
    </Container>
  );
}
