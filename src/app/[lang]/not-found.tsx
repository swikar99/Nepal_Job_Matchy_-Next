import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { JobsMessage } from "@/features/jobs/components/jobs-message";
import { useT } from "#i18n";

export default function NotFound() {
  const tr = useT();
  return (
    <>
      <SiteHeader />
      <main id="main" className="mx-auto w-[min(100%-2rem,64rem)] flex-1 py-12 sm:w-[max(80%,min(100%-3rem,64rem))] sm:py-20 lg:w-[max(80%,min(100%-4rem,64rem))]">
        <JobsMessage as="h1" title={tr("This page doesn't exist")} text={tr("The address may be wrong, or the page may have moved.")} action={{ label: "Go to the home page", href: "/" }} />
      </main>
      <SiteFooter />
    </>
  );
}
