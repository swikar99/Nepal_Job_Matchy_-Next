import { formatDate } from "@/features/jobs/format";
import { cn } from "@/lib/utils";
import type { Subscription } from "../types";
import { useT } from "#i18n";

const STATES: Record<Subscription["state"], { label: string; tone: string }> = {
  active: { label: "Active", tone: "bg-emerald-100 text-emerald-800" },
  waiting: { label: "Waiting for payment", tone: "bg-accent text-primary-900" },
  ended: { label: "Ended", tone: "bg-muted text-foreground" },
};

export function SubscriptionList({ subscriptions }: { subscriptions: Subscription[] }) {
  const tr = useT();
  return (
    <ul className="divide-y">
      {subscriptions.map((s) => (
        <li key={s.id} className="flex flex-wrap items-center gap-x-6 gap-y-2 py-4">
          <span className="min-w-0 flex-1 basis-40">
            <span className="block font-heading text-lg font-semibold">{s.name}</span>
            <span className="text-sm text-muted-foreground">{[s.createdAt && tr("Added {0}", formatDate(s.createdAt)), s.expiresAt && tr(s.state === "ended" ? "ended {0}" : "until {0}", formatDate(s.expiresAt))].filter(Boolean).join(", ")}</span>
          </span>
          {s.allowed > 0 && <span className="text-muted-foreground tabular-nums">{tr("{0} of {1} posts used", s.used, s.allowed)}</span>}
          <span className={cn("rounded-full px-3 py-1 text-sm font-semibold", STATES[s.state].tone)}>{tr(STATES[s.state].label)}</span>
        </li>
      ))}
    </ul>
  );
}
