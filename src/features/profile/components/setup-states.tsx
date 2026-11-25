import { Skeleton } from "@/components/ui/skeleton";
import { useT } from "#i18n";

export function SetupLoading() {
  const tr = useT();
  return (
    <div role="status" className="space-y-5">
      <span className="sr-only">{tr("Loading your profile")}</span>
      <Skeleton className="h-8 w-full" />
      <Skeleton className="h-10 w-3/4" />
      {[1, 2, 3, 4].map((n) => <Skeleton key={n} className="h-13 w-full rounded-xl" />)}
    </div>
  );
}

export function SetupUnavailable() {
  const tr = useT();
  return (
    <div role="alert">
      <h1 className="font-heading text-3xl font-bold tracking-tight">{tr("Your profile isn't loading")}</h1>
      <p className="mt-2 text-lg text-muted-foreground">{tr("Your account is safe. Refresh the page in a minute to continue.")}</p>
    </div>
  );
}
