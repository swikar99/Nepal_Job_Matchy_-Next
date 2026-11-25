import { cn } from "@/lib/utils";
import { useT } from "#i18n";

export function Heading({ title, lead, className }: { title: string; lead?: string; className?: string }) {
  const tr = useT();
  return (
    <div className={cn("max-w-2xl", className)}>
      <h2 className="font-heading text-4xl leading-[1.02] font-bold tracking-[-0.025em] text-balance sm:text-5xl lg:text-6xl">{tr(title)}</h2>
      {lead && <p className="mt-4 text-lg text-pretty opacity-75 sm:text-xl">{tr(lead)}</p>}
    </div>
  );
}
