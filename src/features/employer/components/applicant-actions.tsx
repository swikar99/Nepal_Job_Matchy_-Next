"use client";

import { useTransition } from "react";
import { BookmarkIcon, MessageCircleIcon } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { openChat, saveApplicant, setStatus } from "../actions";
import { useT } from "#i18n";

type Result = { ok: boolean; message?: string; expired?: boolean; errors?: Record<string, string | undefined> };

function useRun() {
  const tr = useT();
  const [pending, start] = useTransition();
  const run = (action: () => Promise<Result | undefined>) => start(async () => {
    const result = await action();
    if (result && !result.ok) toast.error(result.expired ? tr("Your session has ended. Log in again.") : (result.message ?? Object.values(result.errors ?? {})[0] ?? tr("That didn't save. Try again.")));
  });
  return { pending, run };
}

export function SaveApplicant({ id, name, savedId }: { id: number; name: string; savedId: number | null }) {
  const saved = savedId !== null;
  const tr = useT();
  const { pending, run } = useRun();
  return (
    <button type="button" aria-pressed={saved} aria-label={saved ? tr("Remove {0} from saved", name) : tr("Save {0}", name)} disabled={pending} onClick={() => run(() => saveApplicant(id, savedId))}
      className="flex size-11 shrink-0 items-center justify-center rounded-full text-primary outline-none hover:bg-primary-50 focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-50">
      <BookmarkIcon aria-hidden className={cn("size-5", saved && "fill-current")} />
    </button>
  );
}

export function ApplicantActions({ id, name, status }: { id: number; name: string; status: string }) {
  const tr = useT();
  const { pending, run } = useRun();
  const change = (next: string, question?: string) => {
    if (question && !window.confirm(question)) return;
    run(() => setStatus(id, next));
  };
  const done = status === "hired" || status === "rejected";
  return (
    <>
      {!done && status !== "shortlisted" && <Button size="xl" variant="accent" className="h-11" disabled={pending} onClick={() => change("shortlisted")}>{tr("Shortlist")}</Button>}
      {!done && <Button size="xl" variant={status === "shortlisted" ? "default" : "outline"} className="h-11" disabled={pending} onClick={() => change("hired", tr("Mark {0} as hired?", name))}>{tr("Hire")}</Button>}
      {!done && <Button size="xl" variant="outline" className="h-11 hover:border-destructive/40 hover:bg-destructive/10 hover:text-destructive" disabled={pending} onClick={() => change("rejected", tr("Reject {0}? They'll see that they weren't selected.", name))}>{tr("Reject")}</Button>}
      {status === "rejected" && <Button size="xl" variant="outline" className="h-11" disabled={pending} onClick={() => change("applied")}>{tr("Reconsider")}</Button>}
      {status !== "rejected" && <Button size="xl" variant="outline" className="h-11" disabled={pending} onClick={() => run(() => openChat(id))}><MessageCircleIcon aria-hidden />{" "}{tr("Message")}</Button>}
    </>
  );
}
