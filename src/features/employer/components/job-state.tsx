import { cn } from "@/lib/utils";
import type { JobState } from "../types";
import { useT } from "#i18n";

const STATES: Record<JobState, { label: string; tone: string }> = {
  live: { label: "Live", tone: "bg-emerald-100 text-emerald-800" },
  review: { label: "In review", tone: "bg-accent text-primary-900" },
  rejected: { label: "Not approved", tone: "bg-destructive/10 text-destructive" },
  closed: { label: "Closed", tone: "bg-muted text-foreground" },
  expired: { label: "Expired", tone: "bg-muted text-foreground" },
  off: { label: "Not live", tone: "bg-muted text-foreground" },
};
export const stateLabel = (state: JobState) => STATES[state].label;
export const JobStateBadge = ({ state }: { state: JobState }) => {
  const tr = useT();
  return (
  <span className={cn("shrink-0 rounded-full px-3 py-1 text-sm font-semibold", STATES[state].tone)}>{tr(STATES[state].label)}</span>
);
};
