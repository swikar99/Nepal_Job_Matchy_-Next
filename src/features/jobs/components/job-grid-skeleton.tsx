import { Skeleton } from "@/components/ui/skeleton";
import { useT } from "#i18n";

export function JobGridSkeleton({ count = 6 }: { count?: number }) {
  const tr = useT();
  return (
    <div role="status" className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
      <span className="sr-only">{tr("Loading jobs")}</span>
      {Array.from({ length: count }, (_, i) => (
        <Skeleton key={i} className="h-96 rounded-3xl" />
      ))}
    </div>
  );
}
