import { cn } from "@/lib/utils";
import { useT } from "#i18n";

export function Heading({ title, lead, className }: { title: string; lead?: string; className?: string }) {
  const tr = useT();
  return (
    <div className={cn("reveal max-w-2xl", className)}>
      <h2 className="font-heading text-[1.75rem] leading-[1.1] font-bold tracking-[-0.025em] text-balance sm:text-4xl lg:text-[2.75rem] 2xl:text-5xl">{tr(title)}</h2>
      {lead && <p className="mt-3 text-base text-pretty opacity-75 sm:text-lg">{tr(lead)}</p>}
    </div>
  );
}
