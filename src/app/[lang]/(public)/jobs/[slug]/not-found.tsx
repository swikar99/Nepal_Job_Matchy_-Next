import { Container } from "@/components/layout/container";
import { JobsMessage } from "@/features/jobs/components/jobs-message";
import { useT } from "#i18n";

export default function JobNotFound() {
  const tr = useT();
  return (
    <Container className="py-14">
      <JobsMessage as="h1" title={tr("This job isn't available")} text={tr("It may have closed or been removed.")} action={{ label: "See open jobs", href: "/jobs" }} />
    </Container>
  );
}
