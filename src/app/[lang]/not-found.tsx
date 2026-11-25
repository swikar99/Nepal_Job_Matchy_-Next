import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { JobsMessage } from "@/features/jobs/components/jobs-message";
import { useT } from "#i18n";

export default function NotFound() {
  const tr = useT();
  return (
    <>
      <SiteHeader />
      <main id="main" className="mx-auto w-full flex-1 px-5 py-20 sm:w-[80%] sm:px-0">
        <JobsMessage as="h1" title={tr("This page doesn't exist")} text={tr("The address may be wrong, or the page may have moved.")} action={{ label: "Go to the home page", href: "/" }} />
      </main>
      <SiteFooter />
    </>
  );
}
