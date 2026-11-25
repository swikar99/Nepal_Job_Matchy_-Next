import { redirect } from "next/navigation";
import { Suspense } from "react";
import { Container } from "@/components/layout/container";
import { useT } from "#i18n";
import { pageMetadata } from "@/i18n/metadata";

export const generateMetadata = pageMetadata({ title: "Redirecting", robots: { index: false } });

const ALLOWED_HOSTS = new Set(["jobmatchynepal.com", "www.jobmatchynepal.com", "play.google.com", "apps.apple.com"]);

/** Only known destinations, so tracking links can't send people to other sites. */
function safeDestination(raw: string | string[] | undefined) {
  if (typeof raw !== "string") return "/";
  try {
    const url = new URL(raw);
    return url.protocol === "https:" && ALLOWED_HOSTS.has(url.hostname) ? url.href : "/";
  } catch {
    return "/";
  }
}

async function Redirect({ searchParams }: Pick<PageProps<"/[lang]/track/click/[id]">, "searchParams">): Promise<null> {
  redirect(safeDestination((await searchParams).url));
}

export default function ClickTrackerPage({ searchParams }: PageProps<"/[lang]/track/click/[id]">) {
  const tr = useT();
  return (
    <Container className="py-24 text-center text-muted-foreground">
      <p role="status">{tr("Taking you there…")}</p>
      <Suspense><Redirect searchParams={searchParams} /></Suspense>
    </Container>
  );
}
