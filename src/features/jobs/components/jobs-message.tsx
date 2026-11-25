import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useT } from "#i18n";

export function JobsMessage({
  title,
  text,
  action,
  as: Heading = "h2",
}: {
  title: string;
  text: string;
  action?: { label: string; href: string };
  as?: "h1" | "h2";
}) {
  const tr = useT();
  return (
    <div className="flex flex-col items-center rounded-3xl border border-dashed border-primary-200 bg-primary-50/40 px-6 py-12 sm:py-16 text-center">
      <Image src="/images/mascot.webp" alt="" width={700} height={700} className="w-32" />
      <Heading className="mt-5 font-heading text-2xl font-bold tracking-tight">{tr(title)}</Heading>
      <p className="mt-2 max-w-md text-muted-foreground">{tr(text)}</p>
      {action && (
        <Button asChild size="lg" className="mt-6 rounded-full px-5">
          <Link href={action.href}>{tr(action.label)}</Link>
        </Button>
      )}
    </div>
  );
}

export const JobsUnavailable = () => {
  const tr = useT();
  return (
  <JobsMessage title={tr("Jobs aren't loading right now")} text={tr("We couldn't reach the job listings. Refresh the page in a minute to try again.")} />
);
};
