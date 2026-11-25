import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useT } from "#i18n";

/** Temporary content for pages that haven't been built yet. */
export function PagePlaceholder({ title }: { title: string }) {
  const tr = useT();
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-3 px-5 py-24 text-center">
      <Image src="/images/mascot.webp" alt="" width={700} height={700} className="mb-2 w-36" />
      <h1 className="font-heading text-4xl font-bold tracking-tight">{tr(title)}</h1>
      <p className="text-muted-foreground">{tr("This page isn't ready yet.")}</p>
      <Button asChild size="xl" className="mt-3">
        <Link href="/">{tr("Back to home")}</Link>
      </Button>
    </div>
  );
}
