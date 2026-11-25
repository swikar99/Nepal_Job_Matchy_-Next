"use client";

import { useTransition } from "react";
import { Trash2Icon } from "lucide-react";
import { toast } from "sonner";
import { removeEntry } from "@/features/profile/actions";
import type { Entry } from "../types";
import { useT } from "#i18n";

export function RemoveButton({ kind, id, label }: { kind: "experience" | "education" | "language" | "video"; id: number; label: string }) {
  const tr = useT();
  const [pending, start] = useTransition();
  return (
    <button
      type="button"
      disabled={pending}
      aria-label={tr("Remove {0}", label)}
      onClick={() => {
        if (!window.confirm(tr("Remove {0} from your profile?", label))) return;
        start(async () => {
          const result = await removeEntry(kind, id).catch(() => ({ ok: false as const, message: undefined }));
          if (!result.ok) toast.error(result.message ?? tr("That wasn't removed. Try again."));
        });
      }}
      className="flex size-10 shrink-0 items-center justify-center rounded-full text-muted-foreground outline-none hover:bg-destructive/10 hover:text-destructive focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-50"
    >
      <Trash2Icon className="size-[1.15rem]" />
    </button>
  );
}

export function EntryList({ kind, entries }: { kind: "experience" | "education" | "language"; entries: Entry[] }) {
  const tr = useT();
  return (
    <ul className="divide-y">
      {entries.map((e) => (
        <li key={e.id} className="flex items-center gap-4 py-3.5">
          <span className="min-w-0 flex-1">
            <span className="block font-semibold">{tr(e.title)}</span>
            {e.detail && <span className="block">{tr(e.detail)}</span>}
            {e.note && <span className="block text-sm text-muted-foreground">{tr(e.note)}</span>}
          </span>
          <RemoveButton kind={kind} id={e.id} label={e.title} />
        </li>
      ))}
    </ul>
  );
}
